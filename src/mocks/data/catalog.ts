// ERP-owned catalog as the CRM reads it: fabrics, warehouse items (finished products), calculator templates
// and their prices for an order source. Built from the catalog seed shared with the ERP (../shared/catalog/,
// identical in both repos) and served read-only (workspace CLAUDE.md, "Cross-app contract"); catalog
// changes made in the ERP demo are not visible here – except prices: sources, pricelists and prices are shared
// collections the ERP edits (steps 7.6a and 11), read live below.

import { DEMO_FABRICS, FABRIC_TAGS, FABRIC_TYPES, type Fabric } from '../shared/catalog/fabrics';
import { DEMO_PRODUCTS, PRODUCT_CATEGORIES, type Product, type ProductSize } from '../shared/catalog/products';
import {
    DEMO_COMPONENT_OPTION_TEMPLATES, DEMO_COMPONENT_TEMPLATES, DEMO_COMPONENT_TYPES, DEMO_KIT_OPTION_TEMPLATES,
    DEMO_KIT_SIZES, DEMO_KIT_TEMPLATES, type ComponentTemplate, type KitTemplate,
} from '../shared/catalog/calculatorTemplates';
// prices.ts also runs the fabric arrivals seed, which adds rolls / units to the fabrics and products above,
// so the remainders here are the ones the ERP demo starts with
import { COMPONENT_WORK } from '../shared/catalog/prices';
import { fabricTotalLength, priceFor as basePriceFor, productTypeOfFabric, type LiveCatalog } from '../shared/catalog/pricing';
import { DEMO_PRICELISTS } from '../shared/catalog/pricelists';
import { DEMO_PRICES } from '../shared/catalog/prices';
import { getSharedCollection } from '../db';
import { loadSources } from './sources';
import type { PriceOwner } from '../shared/types';

/** A record id as it arrives: a number, a string from a path or query param, or nothing (e.g. an order without a source). */
export type IdLike = number | string | null | undefined;

export { DEMO_FABRICS, DEMO_PRODUCTS, DEMO_KIT_TEMPLATES, DEMO_COMPONENT_TEMPLATES, DEMO_KIT_SIZES };

export const findFabric = (id: IdLike): Fabric | null => DEMO_FABRICS.find((f) => String(f.id) === String(id)) || null;
export const findProduct = (id: IdLike): Product | null => DEMO_PRODUCTS.find((p) => String(p.id) === String(id)) || null;
export const findKitTemplate = (id: IdLike): KitTemplate | null => DEMO_KIT_TEMPLATES.find((k) => String(k.id) === String(id)) || null;
export const findComponentTemplate = (id: IdLike): ComponentTemplate | null => DEMO_COMPONENT_TEMPLATES.find((c) => String(c.id) === String(id)) || null;
const findKitSize = (id: number) => DEMO_KIT_SIZES.find((s) => s.id === id) || null;
const findComponentType = (id: number) => DEMO_COMPONENT_TYPES.find((t) => t.id === id) || null;

// --- prices ----------------------------------------------------------------------------------
// priceFor(owner, id, sourceId): source pricelist -> default list -> null; and the fabric -> product type link
// for kits. Both shared with the seed, which prices the seed orders' carts the same way (../shared/catalog/pricing.ts).

// prices follow the live sources, pricelists and prices the ERP edits (a source moved to another pricelist, a list
// deactivated or made default, a price changed). One response prices many records, so the three collections are
// read once and kept until the current task ends – the next request reads them again.
let live: LiveCatalog | null = null;
const livePricing = (): LiveCatalog => {
    if (!live) {
        live = {
            sources: loadSources(),
            pricelists: getSharedCollection('pricelists', DEMO_PRICELISTS),
            prices: getSharedCollection('prices', DEMO_PRICES),
        };
        setTimeout(() => { live = null; }, 0);
    }
    return live;
};
export const priceFor = (owner: PriceOwner, id: number | string, sourceId: IdLike): number | null => basePriceFor(owner, id, sourceId, livePricing());
export { productTypeOfFabric, fabricTotalLength };

// --- fabrics ---------------------------------------------------------------------------------

const fabricTypeImage = (typeId: number) => DEMO_FABRICS.find((f) => f.type.id === typeId)?.images[0] ?? '';

/** Fabric types with an image (a fabric of that type), as the Fabrics page filter and the calculator show them. */
export const FABRIC_TYPE_LIST = FABRIC_TYPES.map(({ id, type }) => ({ id, type, image: fabricTypeImage(id) }));

export const FABRIC_TAG_LIST = FABRIC_TAGS;

/** A fabric as GET products/fabric/ lists it (FabricItem.jsx; the calculator uses it as the kit's fabric). */
export const serializeFabric = (f: Fabric) => ({
    id: f.id,
    name: f.name,
    code: f.name,
    description: f.description,
    type: { id: f.type.id, type: f.type.type },
    type_id: f.type.id,
    tags: f.tags,
    mono_fabric_type: f.mono_fabric_type,
    is_available: f.is_available,
    images: f.images,
    image: f.images[0] ?? '',
    total_length: fabricTotalLength(f),
});

/** Fabric meters a kit template takes (ERP cost seed: meters per component + the template's extra consumption). */
export const kitTemplateMeters = (t: KitTemplate) =>
    t.component_ids.reduce((sum, id) => sum + (COMPONENT_WORK[id]?.meters ?? 1), 0) + Number(t.additional_fabric_consumption_price || 0) / 10;

/**
 * Kit templates a fabric is sewn into (public fabric card), with the default price and how many kits its
 * remainder is enough for; templates without a price aren't offered to customers.
 */
export const availableKitTemplates = (fabric: Fabric) => {
    const productType = productTypeOfFabric(fabric);
    return DEMO_KIT_TEMPLATES
        .filter((t) => t.fabric_type_id === productType)
        .map((t) => ({
            id: t.id,
            name: t.name,
            price: priceFor('kit_template', t.id, null),
            count: Math.floor(fabricTotalLength(fabric) / kitTemplateMeters(t)),
        }))
        .filter((t) => t.price !== null);
};

// --- warehouse items -------------------------------------------------------------------------

export const CATEGORY_LIST = PRODUCT_CATEGORIES;

export const findVariant = (product: Product | null, typeId: IdLike) => product?.types.find((t) => String(t.id) === String(typeId)) || null;

export const sizeLabel = (size: ProductSize) => `${size.width}x${size.length}`;

/**
 * Sizes of a product with their colors, as StorageItem.jsx / UserPage/Fabric.jsx read them. `price` is
 * { sell_price } (or null without a price) in lists – the storage popup reads price.sell_price – and a plain
 * number on the public product card.
 */
/** One colour of a size: `price` is a number on the public card, { sell_price } in lists. */
interface SizeColor {
    color_id: number;
    name: string;
    type_id: number;
    quantity: number;
    price: number | { sell_price: number } | null;
}
interface SizeEntry {
    size_id: number;
    width: number;
    length: number;
    colors: SizeColor[];
}

const productSizes = (product: Product, sourceId: IdLike, plainPrice: boolean): SizeEntry[] => {
    const sizes: SizeEntry[] = [];
    product.types.forEach((t) => {
        let size = sizes.find((s) => s.size_id === t.size.id);
        if (!size) {
            size = { size_id: t.size.id, width: t.size.width, length: t.size.length, colors: [] };
            sizes.push(size);
        }
        const price = priceFor('warehouse_item_type', t.id, sourceId);
        size.colors.push({
            color_id: t.color.id,
            // StorageItem.jsx paints the swatch with `name` as a CSS color
            name: t.color.hex,
            type_id: t.id,
            quantity: t.quantity,
            price: plainPrice ? price : (price === null ? null : { sell_price: price }),
        });
    });
    // the public card (plain prices) shows customers only the variants that have a price
    return plainPrice
        ? sizes.map((s) => ({ ...s, colors: s.colors.filter((c) => c.price !== null) })).filter((s) => s.colors.length)
        : sizes;
};

export const serializeWarehouseItem = (product: Product, sourceId: IdLike, { plainPrice = false } = {}) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    type: { id: product.category.id, type: product.category.name },
    images: product.images,
    sizes: productSizes(product, sourceId, plainPrice),
});

export const productInStock = (product: Product) => product.types.some((t) => t.quantity > 0);

// --- calculator ------------------------------------------------------------------------------

export const KIT_SIZE_LIST = DEMO_KIT_SIZES.map(({ id, name, short_name }) => ({ id, name, short_name }));

/** Component types with their A/B fabric layout (GET calculator/kit/components/type_templates/). */
export const COMPONENT_TYPE_LIST = DEMO_COMPONENT_TYPES.map(({ id, name, mono_fabric_type, image }) => ({
    id, name, mono_fabric_type, image,
}));

// The calculator marks a missing price with 0 (FabricSizeSecond / ComponentsList / FabricSetItemOptions disable
// zero-priced kits, components and options), unlike the storage popup, which expects null.
const calcPrice = (value: number | null) => value ?? 0;

const withSelected = <T extends { id: number }>(item: T, selectedIds: number[] | null) => (selectedIds ? { ...item, selected: selectedIds.includes(item.id) } : item);

/** Options of a component type; `selectedIds` adds `selected` flags (kit edit). */
export const componentOptions = (typeId: number, sourceId: IdLike, selectedIds: number[] | null = null) => DEMO_COMPONENT_OPTION_TEMPLATES
    .filter((o) => o.type_id === typeId)
    .map((o) => withSelected({
        id: o.id, name: o.name, description: o.description, price: calcPrice(priceFor('component_option_template', o.id, sourceId)),
    }, selectedIds));

export const kitOptions = (sourceId: IdLike, selectedIds: number[] | null = null) => DEMO_KIT_OPTION_TEMPLATES.map((o) => withSelected({
    id: o.id, name: o.name, description: o.description, image: o.image, price: calcPrice(priceFor('kit_option_template', o.id, sourceId)),
}, selectedIds));

export const componentPrice = (componentId: number, sourceId: IdLike) => priceFor('kit_component_template', componentId, sourceId);
export const kitTemplatePrice = (templateId: number, sourceId: IdLike) => priceFor('kit_template', templateId, sourceId);

/**
 * A component template as the calculator reads it. `image` is a string in kits (FabricSizeSecond.jsx
 * passes it on as an <img> src) and an array in the additional-components list and split groups.
 */
interface SerializeComponentOptions {
    imageArray?: boolean;
    selectedOptionIds?: number[] | null;
    extra?: Record<string, unknown>;
}

export const serializeComponent = (
    c: ComponentTemplate, sourceId: IdLike, { imageArray = false, selectedOptionIds = null, extra = {} }: SerializeComponentOptions = {},
) => ({
    id: c.id,
    name: c.name,
    short_name: c.short_name,
    price: calcPrice(componentPrice(c.id, sourceId)),
    size: imageArray ? c.size : { name: c.size },
    image: imageArray ? [c.image] : c.image,
    type_id: c.type_id,
    mono_fabric_type: findComponentType(c.type_id)?.mono_fabric_type ?? null,
    options: componentOptions(c.type_id, sourceId, selectedOptionIds),
    is_custom: false,
    ...extra,
});

/** A kit template for a fabric (GET calculator/kit/templates/ "kit" items). */
export const serializeKitVariant = (t: KitTemplate, fabric: Fabric, sourceId: IdLike) => {
    const price = kitTemplatePrice(t.id, sourceId);
    return {
        id: t.id,
        name: t.name,
        short_name: t.short_name,
        image: t.image,
        price: price ?? 0,
        starting_price: price ?? 0,
        kit_size: findKitSize(t.kit_size_id),
        fabric: serializeFabric(fabric),
        additional_fabric_consumption_count: Number(t.additional_fabric_consumption_price || 0) / 10,
        // a kit template's components exist in the catalog seed
        components: t.component_ids.map((id) => serializeComponent(findComponentTemplate(id)!, sourceId)),
    };
};

export const kitTemplatesFor = (fabric: Fabric, kitSizeId: IdLike) => {
    const productType = productTypeOfFabric(fabric);
    return DEMO_KIT_TEMPLATES.filter((t) => t.fabric_type_id === productType && String(t.kit_size_id) === String(kitSizeId));
};

export const kitSizeName = (t: KitTemplate) => findKitSize(t.kit_size_id)?.name ?? '';
