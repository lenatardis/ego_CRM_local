// Demo build: the AI assistant's lookups in the CRM (workspace POSSIBLE_MIGRATION_PLAN.md, "Assistant only").
// The assistant function (ego_assistant) declares these tools; Gemini asks for them and the chat runs them here,
// in the visitor's browser, against the same mock API the pages use – so answers come from this visitor's demo data.
//
// Rules (the model's output is untrusted): arguments are checked, everything is read only (GET requests that change
// nothing – no `orders/:id/`, which records a recent view), results are small, and text people typed (order and bill
// comments) is never part of a result. Each result has ready-made `lines` in the current language: the model copies
// them. A tool returns `{ result, links }`; links are this app's routes, built here, never from the model's text.

import { baseUrl } from '../api/apiConfig';
import { getAccessToken } from '../utils/authTokens';
import { t } from '../i18n';
// the demo catalog's Ukrainian → English names (the mock backend translates catalog names with it too)
import { CATALOG_EN, localizeCatalogText } from '../mocks/shared/catalog/en';

const MAX_LINES = 15;

class Unavailable extends Error {}

/** GET from the mock API; null for 404. A non-JSON answer means MSW lost its worker (mswRecovery shows a notice). */
const api = async (path) => {
    const response = await fetch(`${baseUrl}${path}`, {
        headers: { Authorization: `Bearer ${getAccessToken()}`, Accept: 'application/json' },
    });
    if (!(response.headers.get('content-type') || '').includes('application/json')) throw new Unavailable();
    if (response.status === 404) return null;
    if (!response.ok) throw new Unavailable();
    return response.json();
};

const money = (value) => {
    const n = Number(value);
    return `${Number.isFinite(n) ? Math.round(n * 100) / 100 : 0} ${t('грн')}`;
};
const date = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('.') : '');
const fullName = (p) => [p?.first_name, p?.last_name].filter(Boolean).join(' ');
const norm = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '').trim();
const text = (value, max = 80) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Cap a result's lines, saying how many were left out. */
const capped = (lines, max = MAX_LINES) => (lines.length > max
    ? [...lines.slice(0, max), t('…і ще {{count}}', { count: lines.length - max })]
    : lines);

// ---- labels, as the pages show them

const orderStatus = (status) => ({
    NEW: t('Замовлення створено'),
    IN_PRODUCTION: t('У виробництві'),
    SHIPMENT_READY: t('Готово до відправки'),
    DELIVERED: t('Доставлено'),
}[status] || status || '–');

const paymentStatus = (payment) => {
    if (!payment || payment.status === 'NONE') return t('Оплату ще не налаштовано');
    if (payment.status === 'PAY_WAIT' && Number(payment.already_paid_amount) > 0) return t('Очікує повної оплати');
    return {
        IN_PROG: t('В обробці'),
        PAY_WAIT: t('Очікує оплати'),
        PAID: t('Оплачено'),
        NOT_PAID: t('Не оплачено'),
    }[payment.status] || payment.status;
};

const billStatus = (status) => ({ PAID: t('Оплачено'), PAY_WAIT: t('Очікує оплати') }[status] || t('Не оплачено'));
const billType = (type) => ({ IBAN: t('Р/Р'), ONLINE: t('Онлайн'), TAX: t('Наложений платіж') }[type] || t('тип не вибрано'));
const billMethod = (method) => ({ FULL: t('Вся сума'), PREPAYMENT: t('Передоплата'), POSTPAID: t('Дооплата') }[method] || '');
const receiptState = (bill) => ({
    IN_PROC: t('квитанція клієнта чекає на перевірку'),
    APPROVED: t('оплату підтверджено'),
    DECLINED: t('квитанцію відхилено'),
}[bill.customer_receipt_approved] || '');

const orderLinks = (id) => [
    { path: `/order_status/${id}`, label: t('№{{id}} – Статус', { id }) },
    { path: `/products/${id}`, label: t('№{{id}} – Товари', { id }) },
    { path: `/deliveryNP/${id}`, label: t('№{{id}} – Доставка', { id }) },
];

// ---- find_orders

const orderLine = (o) => [
    t('№{{id}}', { id: o.id }),
    o.is_general ? '' : t('(підзамовлення до №{{id}})', { id: o.general_order?.id }),
    fullName(o.customer),
    o.customer?.phone || '',
    o.source?.name || '',
    o.payment?.final_amount != null ? money(o.payment.final_amount) : '',
    paymentStatus(o.payment),
    orderStatus(o.status),
    date(o.created),
].filter(Boolean).join(' · ');

const findOrders = async ({ query }) => {
    const q = text(query, 100);
    if (!q) return { result: { error: 'query is required' } };
    const data = await api(`search/?query=${encodeURIComponent(q)}&is_order=true&is_fabric=true&is_warehouse_item=true&page=1`);
    const items = data?.orders?.items ?? [];
    const count = data?.orders?.count ?? items.length;
    if (!items.length) return { result: { found: 0, lines: [t('Замовлень не знайдено')] } };
    const shown = items.slice(0, 8);
    const lines = shown.map(orderLine);
    if (count > shown.length) lines.push(t('Знайдено {{count}}, показано {{shown}} найновіших', { count, shown: shown.length }));
    return { result: { found: count, lines }, links: shown.length === 1 ? orderLinks(shown[0].id) : [] };
};

// ---- get_order

/** The order as the list and search return it (no recent-view side effect, unlike orders/:id/). */
const findOrder = async (id) => {
    const data = await api(`search/?query=${id}&is_order=true&is_fabric=false&is_warehouse_item=false&page=1`);
    return (data?.orders?.items ?? []).find((o) => o.id === id) ?? null;
};

const cartLine = (p) => {
    const price = money(p.kit ? p.kit.price : p.warehouse_item?.price);
    const what = p.kit
        ? t('Комплект {{name}}, тканина {{fabric}}', { name: text(p.kit.name), fabric: text(p.kit.fabric) })
        : [text(p.warehouse_item?.name), p.warehouse_item?.size].filter(Boolean).join(' ');
    const made = p.manufacturing
        ? t(', виробництво: {{stage}} (№{{id}})', { stage: t(p.manufacturing.status), id: p.manufacturing.id })
        : '';
    return `${what} – ${price}${made}`;
};

const getOrder = async ({ number }) => {
    const id = Number(number);
    if (!Number.isInteger(id) || id <= 0) return { result: { error: 'number must be an order number' } };
    const order = await findOrder(id);
    if (!order) return { result: { found: 0, lines: [t('Замовлення №{{id}} не знайдено', { id })] } };

    const [cart, bills, delivery, suborders] = await Promise.all([
        api(`products/order-product/?order=${id}`),
        order.payment ? api(`payments_types/payment_bill/?payment_id=${order.payment.id}`) : [],
        api(`delivery/nova_poshta/item/?order_id=${order.is_general ? id : order.general_order?.id}`),
        order.is_general && order.sub_orders_count ? api(`orders/sub-orders/?general_order=${id}`) : [],
    ]);

    const p = order.payment;
    const lines = [
        order.is_general
            ? t('Замовлення №{{id}} від {{date}}, статус: {{status}}.', { id, date: date(order.created), status: orderStatus(order.status) })
            : t('Підзамовлення №{{id}} до замовлення №{{general}}, від {{date}}.', { id, general: order.general_order?.id, date: date(order.created) }),
        t('Клієнт: {{name}}, {{phone}}. Джерело: {{source}}. Менеджер: {{manager}}.', {
            name: fullName(order.customer) || '–', phone: order.customer?.phone || '–',
            source: order.source?.name || '–', manager: fullName(order.manager) || '–',
        }),
        p
            ? t('Оплата: {{status}}. Сума {{amount}}, знижка {{discount}}, до сплати {{final}}, оплачено {{paid}}.', {
                status: paymentStatus(p), amount: money(p.amount),
                discount: p.discount_type === 'PERC' ? `${Number(p.discount_amount) || 0}%` : money(p.discount_amount),
                final: money(p.final_amount), paid: money(p.already_paid_amount),
            })
            : t('Оплата: {{status}}.', { status: paymentStatus(p) }),
    ];
    if (order.is_immediate) lines.push(t('Термінове замовлення.'));

    (bills ?? []).forEach((b, i) => {
        const receipt = receiptState(b);
        lines.push(t('Рахунок №{{n}}: {{type}}, {{method}}, {{amount}} – {{status}}{{receipt}}.', {
            n: i + 1, type: billType(b.type), method: billMethod(b.method),
            amount: b.prepayment_amount == null ? t('сума не вказана') : money(b.prepayment_amount),
            status: billStatus(b.status), receipt: receipt ? ` (${receipt})` : '',
        }));
    });
    if (p && !(bills ?? []).length) lines.push(t('Рахунків ще немає.'));

    if ((cart ?? []).length) (cart ?? []).forEach((item) => lines.push(t('Товар: {{line}}', { line: cartLine(item) })));
    else lines.push(t('У кошику немає товарів.'));

    const ttn = delivery?.[0]?.delivery?.ttn;
    lines.push(ttn ? t('Доставка Новою Поштою: ТТН {{ttn}}.', { ttn }) : t('ТТН ще не створено.'));

    (suborders ?? []).forEach((s) => lines.push(t('Підзамовлення: {{line}}', { line: orderLine(s) })));

    // What the pages lock, by their own rules (Products / OrderCreate / OrderStatus, Order.jsx delete).
    if (p?.status === 'PAID') {
        lines.push(t('Замовлення оплачено: товари, дані клієнта і рахунки не редагуються.'));
    } else if (p?.status === 'PAY_WAIT') {
        lines.push(t('Поки статус оплати "Очікує оплати", товари, дані клієнта і рахунки не редагуються – щоб змінити, переведіть його в "В обробці" на сторінці "Статус".'));
    }
    // the mock's delete guard (deleteBlocker): a paid bill or production (suborders are checked there too)
    const blockers = [
        (bills ?? []).some((b) => b.status === 'PAID') && t('є оплачений рахунок'),
        (cart ?? []).some((item) => item.manufacturing) && t('товар у виробництві'),
    ].filter(Boolean);
    if (blockers.length) lines.push(t('Видалити замовлення не можна, бо {{reasons}}.', { reasons: blockers.join(t(' і ')) }));
    return { result: { found: 1, lines: capped(lines) }, links: orderLinks(id) };
};

// ---- kit_prices

/**
 * A word as given and in the other language: the model may pass "сатин" while the API answers in English ("Satin"),
 * or the reverse. Catalog names only (fabric types, sizes, sources, categories).
 */
/** A loose stem, so plurals and cases match ("blankets" → blanke, "ковдри" → ковдр). */
const stem = (word) => (word.length > 6 ? word.slice(0, -2) : word.length > 4 ? word.slice(0, -1) : word);

let pairs = null; // one-word catalog names [uk, en], normalized, built once
const variants = (word) => {
    const raw = String(word ?? '').trim();
    const capital = raw.charAt(0).toUpperCase() + raw.slice(1);
    pairs ??= Object.entries(CATALOG_EN).map(([uk, en]) => [norm(uk), norm(en)]).filter(([uk, en]) => !/\s/.test(uk + en));
    const w = norm(raw);
    // another form of a one-word name ("ковдри" → ковдра / blanket, "blankets" → blanket / ковдра)
    const forms = w.length > 3 ? pairs.filter(([uk, en]) => uk.startsWith(stem(w)) || en.startsWith(stem(w))).flat() : [];
    return [...new Set([raw, localizeCatalogText(raw), localizeCatalogText(capital), ...forms].map(norm).filter(Boolean))];
};

const pick = (list, wanted, ...fields) => {
    const ws = variants(wanted);
    if (!ws.length) return null;
    const value = (x, f) => norm(x[f]);
    return list.find((x) => fields.some((f) => ws.includes(value(x, f))))
        || list.find((x) => fields.some((f) => value(x, f) && ws.some((w) => value(x, f).startsWith(w) || w.startsWith(value(x, f)))))
        || list.find((x) => fields.some((f) => value(x, f) && ws.some((w) => value(x, f).includes(stem(w)))))
        || null;
};

const kitPrices = async ({ fabric_type: fabricType, size, source }) => {
    const [catalog, sources] = await Promise.all([api('calculator/kit/templates/size/'), api('orders/source/')]);
    const types = catalog?.fabric_types ?? [];
    const sizes = catalog?.kit_template_size ?? [];
    const names = (list, f) => list.map((x) => x[f]).join(', ');

    const type = pick(types, fabricType, 'type');
    if (!type) return { result: { error: 'Name a fabric type', fabric_types: names(types, 'type') } };
    const chosenSize = size ? pick(sizes, size, 'name', 'short_name') : null;
    if (size && !chosenSize) return { result: { error: 'Unknown size', sizes: names(sizes, 'name') } };
    const src = source ? pick(sources ?? [], source, 'name') : null;
    if (source && !src) return { result: { error: 'Unknown source', sources: names(sources ?? [], 'name') } };

    const fabrics = await api(`products/fabric/?type=${type.id}&page=1`);
    const fabric = fabrics?.fabrics?.[0];
    const head = src
        ? t('Ціни для джерела {{source}}, тканина {{type}}:', { source: src.name, type: type.type })
        : t('Стандартні ціни (без джерела), тканина {{type}}:', { type: type.type });
    if (!fabric) return { result: { lines: [head, t('Тканин цього типу немає.')] } };

    const lines = [head];
    for (const s of chosenSize ? [chosenSize] : sizes) {
        const data = await api(`calculator/kit/templates/?fabric_id=${fabric.id}&kit_template_size_id=${s.id}${src ? `&source_id=${src.id}` : ''}`);
        const kits = data?.kit ?? [];
        if (!kits.length) {
            lines.push(t('{{size}}: комплектів немає', { size: s.name }));
            continue;
        }
        lines.push(`${s.name}: ${kits.map((k) => `${text(k.name)} – ${Number(k.price) > 0 ? money(k.price) : t('без ціни')}`).join('; ')}`);
    }
    // the model once read 5x7 / 7x7 as "density and number of pillowcases": say what they are
    if (lines.some((line) => /[57]\s*[x×]\s*7/.test(line))) lines.push(t('5x7 і 7x7 у назві комплекту – розмір наволочок у ньому (Наволочка 5x7 або 7x7).'));
    lines.push(t('Опції та додаткові компоненти рахуються окремо; знижка – на сторінці "Статус".'));
    return { result: { lines: capped(lines) } };
};

// ---- stock

const productLine = (item) => {
    const sizes = (item.sizes ?? []).map((s) => {
        const colors = s.colors ?? [];
        const quantity = colors.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0);
        const prices = colors.map((c) => Number(c.price?.sell_price)).filter((n) => n > 0);
        const price = prices.length
            ? (Math.min(...prices) === Math.max(...prices) ? money(prices[0]) : `${Math.min(...prices)}–${money(Math.max(...prices))}`)
            : t('без ціни');
        return t('{{size}}: {{quantity}} шт, {{price}}', { size: `${s.width}x${s.length}`, quantity, price });
    });
    return `${text(item.name)} (${text(item.category?.name)}): ${sizes.join('; ') || t('немає в наявності')}`;
};

/** Every fabric (a few pages of the list). */
const allFabrics = async () => {
    const first = await api('products/fabric/?page=1');
    const pages = Math.min(Number(first?.total_pages) || 1, 10);
    const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => api(`products/fabric/?page=${i + 2}`)));
    return [first, ...rest].flatMap((page) => page?.fabrics ?? []);
};

// Matched here, on the names as the API returns them in the current language (its own `search` knows only the
// Ukrainian names). The catalog is small: 15 products, ~60 fabrics.
const stock = async ({ query } = {}) => {
    const words = text(query, 60).split(/\s+/).filter(Boolean);
    // every word, in either language, loosely (plurals)
    const matches = (...names) => {
        const haystack = norm(names.join(' '));
        return words.every((word) => variants(word).some((w) => haystack.includes(stem(w))));
    };
    const [productPage, fabricList] = await Promise.all([api('products/warehouse-items/?page_size=100&page=1'), allFabrics()]);
    const products = (productPage?.items ?? []).filter((p) => matches(p.name, p.category?.name, p.type?.type));
    const fabrics = fabricList.filter((f) => matches(f.name, f.type?.type));

    const fabricLines = words.length
        ? fabrics.map((f) => t('Тканина {{name}} ({{type}}): {{length}} м', {
            name: text(f.name), type: text(f.type?.type), length: f.total_length ?? 0,
        }))
        // no search: metres per fabric type instead of every fabric
        : Object.entries(fabrics.reduce((sum, f) => ({ ...sum, [f.type?.type]: (sum[f.type?.type] || 0) + (Number(f.total_length) || 0) }), {}))
            .map(([type, length]) => t('Тканини {{type}}: {{length}} м разом', { type: text(type), length }));
    const lines = [...products.map((item) => t('Товар: {{line}}', { line: productLine(item) })), ...fabricLines];
    if (!lines.length) return { result: { found: 0, lines: [t('Нічого не знайдено')] } };
    return {
        // the whole catalog fits: 15 products + a line per fabric type
        result: { lines: capped(lines, 25) },
        links: [
            ...(products.length ? [{ path: '/storage/', label: t('Продукція') }] : []),
            ...(fabrics.length ? [{ path: '/fabrics/', label: t('Тканини') }] : []),
        ],
    };
};

// ---- the runner

const TOOLS = { find_orders: findOrders, get_order: getOrder, kit_prices: kitPrices, stock };

/** Runs a tool the assistant asked for: `{ result, links }`, never throws. */
export const runCrmTool = async (name, args) => {
    const tool = TOOLS[name];
    if (!tool) return { result: { error: 'This tool is not available.' } };
    const safeArgs = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
    try {
        return await tool(safeArgs);
    } catch (error) {
        return { result: { error: error instanceof Unavailable ? 'Data unavailable' : 'Lookup failed' } };
    }
};

/** Page keys the help passages link to (the function's CRM_PAGES) → routes; order pages use the open order. */
export const crmHelpPath = (page, orderId) => {
    const fixed = { main: '/', fabrics: '/fabrics/', storage: '/storage/' }[page];
    if (fixed) return fixed;
    if (!orderId) return null;
    return {
        order: `/order/${orderId}`,
        products: `/products/${orderId}`,
        calculator: `/calculator/${orderId}`,
        delivery: `/deliveryNP/${orderId}`,
        status: `/order_status/${orderId}`,
    }[page] ?? null;
};
