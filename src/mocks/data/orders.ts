// Orders, customers and payments behind the mock backend.
//
// Orders, customers and payment bills are shared with the ERP demo (../../../CLAUDE.md, "Cross-app contract"):
// they live in the shared store in the seed's record shape (ids for related records, payment embedded in
// the order) and are expanded into the nested objects the components read when a response is built.
// Collections are re-read on every request because the ERP may change them in another tab.

import { getCollection, getSharedCollection, saveCollection, saveSharedCollection, nextId } from '../db';
import { deleteOrderProductsOf, itemCountsOf, loadOrderProducts } from './orderProducts';
import { deleteNpItemsOf } from './novaPoshta';
import { loadProduction } from './production';
import { findSource } from './sources';
import {
    SEED_CUSTOMERS, SEED_MANAGERS, SEED_ORDERS, SEED_PAYMENT_BILLS, money, resolveDemoAsset, toIso,
} from '../shared/seed';
import { APP_BASE_URL } from '../appBaseUrl';
import { t } from '../../i18n';
import type { Customer, Order, OrderProduct, PaymentBill } from '../shared/types';

export const loadOrders = (): Order[] => getSharedCollection('orders', SEED_ORDERS);
export const saveOrders = (orders: Order[]) => saveSharedCollection('orders', orders);
export const loadCustomers = (): Customer[] => getSharedCollection('customers', SEED_CUSTOMERS);
export const saveCustomers = (customers: Customer[]) => saveSharedCollection('customers', customers);
export const loadPaymentBills = (): PaymentBill[] => getSharedCollection('paymentBills', SEED_PAYMENT_BILLS);
export const savePaymentBills = (bills: PaymentBill[]) => saveSharedCollection('paymentBills', bills);

export const nowIso = () => toIso(new Date());

// order sources are owned by the ERP and read live from the shared store: ./sources.ts

const findManager = (id: number | null) => SEED_MANAGERS.find((m) => String(m.id) === String(id)) || null;

// --- recent views ("history" tab), CRM-private: { [managerId]: [orderId, newest first] } -------

type RecentViews = Record<string, number[]>;

const RECENT_VIEWS_LIMIT = 10;

// a fresh demo already has some history: each manager's newest orders
const seedRecentViews = (): RecentViews => Object.fromEntries(SEED_MANAGERS.map((m) => [
    m.id,
    SEED_ORDERS.filter((o) => o.manager_id === m.id).slice(-6).reverse().map((o) => o.id),
]));

export const getRecentViewIds = (managerId: number | string): number[] => getCollection('recentViews', seedRecentViews())[managerId] ?? [];

export const addRecentView = (managerId: number, orderId: number) => {
    const views = getCollection('recentViews', seedRecentViews());
    const ids = (views[managerId] ?? []).filter((id) => id !== orderId);
    views[managerId] = [orderId, ...ids].slice(0, RECENT_VIEWS_LIMIT);
    saveCollection('recentViews');
};

// --- response shapes -------------------------------------------------------------------------

/** Newest created first (ids break ties), as the order lists show them. */
export const byNewest = (a: Order, b: Order) => b.created.localeCompare(a.created) || b.id - a.id;

const toNumber = (v: unknown): number | null => (v === null || v === undefined || v === '' ? null : Number(v));
/** Decimal fields come back as strings with two decimals, as DRF serializes them. */
export const toMoney = (v: unknown): string | null => {
    const n = toNumber(v);
    return n === null || Number.isNaN(n) ? null : money(n);
};

const alreadyPaid = (orderId: number, bills: PaymentBill[]) => money(
    bills
        .filter((b) => b.order_id === orderId && b.status === 'PAID')
        .reduce((sum, b) => sum + Number(b.prepayment_amount), 0),
);

export const serializePayment = (order: Order, bills: PaymentBill[] = loadPaymentBills()) =>
    order.payment ? { ...order.payment, already_paid_amount: alreadyPaid(order.id, bills) } : null;

/**
 * The order's link for the customer ("Посилання на замовлення"): the client status page `/orders/?order=<hash>`
 * (ClientPage.jsx); for a logged-in manager App.jsx turns the same link into the staff order page.
 */
export const clientUrl = (order: Order) => `${window.location.origin}${APP_BASE_URL}orders/?order=${order.order_hash}`;

/** A payment bill as the bill endpoints and the client status page return it (amounts as numbers: Bill.jsx adds them). */
export const serializeBill = (bill: PaymentBill, order: Order | null | undefined) => ({
    id: bill.id,
    payment: order?.payment?.id ?? null,
    order: bill.order_id,
    type: bill.type,
    method: bill.method,
    status: bill.status,
    prepayment_amount: bill.prepayment_amount === null ? null : Number(bill.prepayment_amount),
    prepayment_datetime: bill.prepayment_datetime,
    paid_datetime: bill.paid_datetime,
    comment: bill.comment ?? null,
    receipt_url: bill.receipt_url,
    customer_receipt: resolveDemoAsset(bill.customer_receipt, APP_BASE_URL),
    customer_receipt_approved: bill.customer_receipt_approved,
});

/** An order is paid once all its bills are paid and they cover its total (the seed's rule for PAID). */
// callers check that the order has a payment
export const updatePaidStatus = (order: Order, bills: PaymentBill[]) => {
    const own = bills.filter((b) => b.order_id === order.id);
    const paid = own.filter((b) => b.status === 'PAID').reduce((sum, b) => sum + Number(b.prepayment_amount), 0);
    if (own.length && own.every((b) => b.status === 'PAID') && paid >= Number(order.payment!.final_amount)) {
        order.payment!.status = 'PAID';
    }
};

/** An order as GET orders/, GET orders/:id/ and POST orders/ return it. */
/** Collections already read for a batch of orders (each is re-read when missing). */
interface SerializeContext {
    orders?: Order[];
    customers?: Customer[];
    bills?: PaymentBill[];
    products?: OrderProduct[];
}

export const serializeOrder = (order: Order, ctx: SerializeContext = {}) => {
    const orders = ctx.orders ?? loadOrders();
    const customers = ctx.customers ?? loadCustomers();
    const bills = ctx.bills ?? loadPaymentBills();
    const products = ctx.products ?? loadOrderProducts();

    const manager = findManager(order.manager_id);
    const customer = customers.find((c) => c.id === order.customer_id) ?? null;
    const general = order.general_order_id ? orders.find((o) => o.id === order.general_order_id) : null;

    return {
        id: order.id,
        created: order.created,
        modified: order.modified,
        status: order.status,
        is_general: order.is_general,
        is_immediate: order.is_immediate,
        is_favourite: order.is_favourite,
        comment: order.comment,
        order_hash: order.order_hash,
        url: clientUrl(order),
        general_order: general
            ? { id: general.id, status: general.status, payment: serializePayment(general, bills) }
            : null,
        sub_orders_count: order.is_general ? orders.filter((o) => o.general_order_id === order.id).length : 0,
        ...itemCountsOf(order.id, products),
        source: findSource(order.source_id),
        manager: manager
            ? { id: manager.id, username: manager.username, first_name: manager.first_name, last_name: manager.last_name, middle_name: '' }
            : null,
        customer,
        payment: serializePayment(order, bills),
    };
};

/** Serializes several orders, reading the shared collections once. */
export const serializeOrders = (list: Order[], orders: Order[] = loadOrders()) => {
    const ctx = { orders, customers: loadCustomers(), bills: loadPaymentBills(), products: loadOrderProducts() };
    return list.map((o) => serializeOrder(o, ctx));
};

// --- changes ---------------------------------------------------------------------------------

const randomHash = () => Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

/** A new order record in the shared shape; customer and payment are attached later by their own upserts. */
export const makeOrder = (orders: Order[], fields: Partial<Order>): Order => {
    const now = nowIso();
    return {
        id: nextId(orders),
        created: now,
        modified: now,
        status: 'NEW',
        is_general: true,
        general_order_id: null,
        is_immediate: false,
        is_favourite: false,
        comment: null,
        order_hash: randomHash(),
        manager_id: null,
        customer_id: null,
        source_id: null,
        payment: null,
        ...fields,
    };
};

export const nextPaymentId = (orders: Order[]) => orders.reduce((max, o) => Math.max(max, o.payment?.id ?? 0), 0) + 1;

/**
 * Why an order can't be deleted, or '' when it can (null: no such order). The ERP keeps records that point at CRM
 * orders and bills (../../../CLAUDE.md, steps 7.4 / 7.5): money received – any paid bill of the order or its
 * suborders (a linked Privat payment, an approved receipt, an online payment) – or production – an ERP manufacturing
 * order for it – makes it undeletable; neither app has a "cancelled" order, so such an order is finished, not erased.
 */
export const deleteBlocker = (orderId: number, orders: Order[] = loadOrders(), bills: PaymentBill[] = loadPaymentBills()): string | null => {
    if (!orders.some((o) => o.id === orderId)) return null;
    const ids = new Set(orders.filter((o) => o.id === orderId || o.general_order_id === orderId).map((o) => o.id));
    if (bills.some((b) => ids.has(b.order_id) && b.status === 'PAID')) return t('По замовленню вже є оплата.');
    if (loadProduction().some((p) => ids.has(p.order_id))) return t('Замовлення у виробництві.');
    return '';
};

/**
 * Drops an order, its suborders and their payment bills from the shared store, and the CRM-private records
 * keyed by them (new ids are max + 1, so a later order may get a deleted order's id).
 */
export const deleteOrderCascade = async (orderId: number) => {
    const orders = loadOrders();
    const removed = new Set(orders.filter((o) => o.id === orderId || o.general_order_id === orderId).map((o) => o.id));
    saveOrders(orders.filter((o) => !removed.has(o.id)));
    const bills = loadPaymentBills();
    if (bills.some((b) => removed.has(b.order_id))) {
        saveSharedCollection('paymentBills', bills.filter((b) => !removed.has(b.order_id)));
    }

    const views = getCollection('recentViews', seedRecentViews());
    Object.keys(views).forEach((managerId) => {
        views[managerId] = views[managerId].filter((id) => !removed.has(id));
    });
    saveCollection('recentViews');
    deleteOrderProductsOf(removed);
    await deleteNpItemsOf(removed);
};
