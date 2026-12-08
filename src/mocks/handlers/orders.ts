import { http, HttpResponse } from 'msw';
import { API, withAuth, isSet, toBoolOrUndefined, notFound, jsonBody } from './utils';
import {
    addRecentView, byNewest, deleteBlocker, deleteOrderCascade, getRecentViewIds, loadOrders, makeOrder,
    nextPaymentId, nowIso, saveOrders, serializeOrder, serializeOrders,
} from '../data/orders';
import { copyOrderProducts } from '../data/orderProducts';
import { activeSources, isActiveSource } from '../data/sources';
import type { Order } from '../shared/types';

// Response shapes follow src/api/ordersApi.js and the components using it:
//   GET    orders/?page&manager&is_general&is_favourite -> { orders, total_pages } (Main.jsx)
//   GET    orders/recent-views/?manager=                -> { orders, total_pages } (the "history" tab)
//   GET    orders/sub-orders/?general_order=            -> [order] (Order.jsx, Products.jsx, OrderStatus.jsx)
//   GET    orders/source/                               -> [{ id, name }]
//   GET    orders/:id/                                  -> order (also recorded as a recent view)
//   POST   orders/                                      -> order; creates, or updates when the body has `id`
//   POST   orders/duplicate/ { order_id }               -> the new order
//   DELETE orders/:id/                                  -> 204; 400 { detail } when the ERP depends on it (deleteBlocker)

const PAGE_SIZE = 26; // demo page size for lists without their own page_size (2026-11-11, at the user's request)

const pageOf = (list: Order[], page: string | null) => {
    const current = Math.max(1, Number(page) || 1);
    return {
        orders: list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
        total_pages: Math.max(1, Math.ceil(list.length / PAGE_SIZE)),
    };
};

const findOrder = (orders: Order[], id: unknown) => orders.find((o) => String(o.id) === String(id));

// POST orders/ body keys -> stored fields (relations are sent as ids)
const ORDER_FIELDS: Record<string, keyof Order> = {
    manager: 'manager_id',
    customer: 'customer_id',
    source: 'source_id',
    general_order: 'general_order_id',
    is_general: 'is_general',
    is_immediate: 'is_immediate',
    is_favourite: 'is_favourite',
    comment: 'comment',
    status: 'status',
};
const ID_FIELDS: (keyof Order)[] = ['manager_id', 'customer_id', 'source_id', 'general_order_id'];

/** POST orders/ as the order form sends it: relations as ids, `id` when updating. */
type OrderBody = Record<string, unknown> & { id?: number | string };

/**
 * Stored field values from a request body, or { errors } as DRF would answer them. A source deleted in the ERP can't
 * be given to an order any more; an order that already has it keeps it (`current`: the order being updated).
 */
const parseOrderBody = (
    body: OrderBody, orders: Order[], current: Order | null | undefined = null,
): { fields: Partial<Order>; errors?: undefined } | { fields?: undefined; errors: Record<string, string[]> } => {
    // filled from the body key by key; each value is the one the original backend would have stored
    const fields: Record<string, unknown> = {};
    Object.entries(ORDER_FIELDS).forEach(([key, field]) => {
        if (!(key in body)) return;
        const value = body[key];
        fields[field] = ID_FIELDS.includes(field) ? (isSet(value) ? Number(value) : null) : value;
    });
    if (fields.source_id && !isActiveSource(fields.source_id) && fields.source_id !== current?.source_id) {
        return { errors: { source: [`Invalid pk "${body.source}" - object does not exist.`] } };
    }
    if (fields.general_order_id && !findOrder(orders, fields.general_order_id)) {
        return { errors: { general_order: [`Invalid pk "${body.general_order}" - object does not exist.`] } };
    }
    if (fields.comment === '') fields.comment = null;
    return { fields: fields as Partial<Order> };
};

export const orderHandlers = [
    http.get(`${API}/orders/`, withAuth(({ request }) => {
        const params = new URL(request.url).searchParams;
        const isGeneral = toBoolOrUndefined(params.get('is_general'));
        const isFavourite = toBoolOrUndefined(params.get('is_favourite'));
        const manager = params.get('manager');

        const orders = loadOrders();
        const list = orders
            .filter((o) => isGeneral === undefined || o.is_general === isGeneral)
            .filter((o) => isFavourite === undefined || o.is_favourite === isFavourite)
            .filter((o) => !isSet(manager) || String(o.manager_id) === manager)
            .sort(byNewest);

        const { orders: pageItems, total_pages } = pageOf(list, params.get('page'));
        return HttpResponse.json({ orders: serializeOrders(pageItems, orders), total_pages, count: list.length });
    })),

    http.get(`${API}/orders/recent-views/`, withAuth(({ request, user }) => {
        const manager = new URL(request.url).searchParams.get('manager') || user.id;
        const orders = loadOrders();
        const list = getRecentViewIds(manager).map((id) => findOrder(orders, id)).filter((o): o is Order => !!o);
        return HttpResponse.json({ orders: serializeOrders(list, orders), total_pages: 1, count: list.length });
    })),

    http.get(`${API}/orders/sub-orders/`, withAuth(({ request }) => {
        const generalId = new URL(request.url).searchParams.get('general_order');
        const orders = loadOrders();
        const list = orders.filter((o) => String(o.general_order_id) === String(generalId)).sort(byNewest);
        return HttpResponse.json(serializeOrders(list, orders));
    })),

    http.get(`${API}/orders/source/`, withAuth(() => HttpResponse.json(activeSources()))),

    http.post(`${API}/orders/duplicate/`, withAuth(async ({ request, user }) => {
        const { order_id } = await jsonBody<{ order_id?: number | string }>(request);
        const orders = loadOrders();
        const original = findOrder(orders, order_id);
        if (!original) return notFound();

        // a copy for the same customer, source and products, taken by the manager who duplicates it; not paid yet
        const copy = makeOrder(orders, {
            is_immediate: original.is_immediate,
            comment: original.comment,
            manager_id: user.id,
            customer_id: original.customer_id,
            source_id: original.source_id,
        });
        if (original.payment) {
            const { amount, final_amount, discount_type, discount_amount } = original.payment;
            copy.payment = {
                id: nextPaymentId(orders),
                status: 'NONE',
                type: null,
                amount,
                final_amount,
                discount_type,
                discount_amount,
                post_paid_amount: null,
                receipt_url: null,
            };
        }
        orders.push(copy);
        saveOrders(orders);
        copyOrderProducts(original.id, copy.id, copy.created);
        return HttpResponse.json(serializeOrder(copy, { orders }), { status: 201 });
    })),

    http.get(`${API}/orders/:id/`, withAuth(({ params, user }) => {
        const orders = loadOrders();
        const order = findOrder(orders, params.id);
        if (!order) return notFound();
        addRecentView(user.id, order.id);
        return HttpResponse.json(serializeOrder(order, { orders }));
    })),

    http.post(`${API}/orders/`, withAuth(async ({ request }) => {
        const body = await jsonBody<OrderBody>(request);
        const orders = loadOrders();
        const current = isSet(body.id) ? findOrder(orders, body.id) : null;
        const { fields, errors } = parseOrderBody(body, orders, current);
        if (errors) return HttpResponse.json(errors, { status: 400, statusText: 'Bad Request' });

        if (isSet(body.id)) {
            const order = findOrder(orders, body.id);
            if (!order) return notFound();
            Object.assign(order, fields, { modified: nowIso() });
            saveOrders(orders);
            return HttpResponse.json(serializeOrder(order, { orders }));
        }

        const order = makeOrder(orders, fields);
        // a suborder belongs to its general order's customer and source unless the body says otherwise
        if (!order.is_general && order.general_order_id) {
            // checked by parseOrderBody
            const general = findOrder(orders, order.general_order_id)!;
            order.customer_id ??= general.customer_id;
            order.source_id ??= general.source_id;
        }
        orders.push(order);
        saveOrders(orders);
        return HttpResponse.json(serializeOrder(order, { orders }), { status: 201 });
    })),

    http.delete(`${API}/orders/:id/`, withAuth(async ({ params }) => {
        const blocker = deleteBlocker(Number(params.id));
        if (blocker === null) return notFound();
        if (blocker) return HttpResponse.json({ detail: blocker }, { status: 400, statusText: 'Bad Request' });
        await deleteOrderCascade(Number(params.id));
        return new HttpResponse(null, { status: 204 });
    })),
];
