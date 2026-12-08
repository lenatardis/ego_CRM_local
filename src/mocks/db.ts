// Tiny "database" behind the mock backend (MSW handlers).
//
// Each collection starts from its seed data and is written to localStorage only after a handler
// changes it, so read-only collections are always served straight from the seed and changed ones
// survive page reloads. Everything stays in the visitor's own browser.
//
// Two stores, because the ERP demo runs on the same github.io origin (see ../../CLAUDE.md, "Cross-app contract"):
//   - CRM-private collections under `ego-demo:crm:*`;
//   - collections shared with the ERP (orders, customers, payment bills) under `ego-demo:shared:*`.
//     Their seed is identical in both apps, so whichever app writes first, the other reads the same data.
//     Shared collections are re-read from localStorage on every access: the ERP may change them in another tab.

// Bump when CRM-private seed data or record shapes change: previously stored CRM demo data is then discarded.
const DATA_VERSION = 4;
// Bump together with the ERP (same value in both repos) when shared seed data or record shapes change.
const SHARED_DATA_VERSION = 5;

// localStorage can be unavailable (blocked storage, some private modes): fall back to memory only.
const storage = {
    get(key: string): string | null {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    set(key: string, value: string): void {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.warn('[demo db] Could not persist demo data:', error);
        }
    },
    removeAll(prefix: string): void {
        try {
            Object.keys(localStorage)
                .filter((key) => key.startsWith(prefix))
                .forEach((key) => localStorage.removeItem(key));
        } catch {
            // nothing stored, nothing to remove
        }
    },
};

const readJson = <T>(key: string): T | null => {
    try {
        const raw = storage.get(key);
        return raw === null ? null : JSON.parse(raw);
    } catch {
        return null;
    }
};

const ensureVersion = (prefix: string, version: number): void => {
    const key = `${prefix}version`;
    if (storage.get(key) !== String(version)) {
        storage.removeAll(prefix);
        storage.set(key, String(version));
    }
};

// --- CRM-private collections -----------------------------------------------------------------

const PREFIX = 'ego-demo:crm:';
ensureVersion(PREFIX, DATA_VERSION);

// collection name -> its live state (whatever shape that collection has)
const cache: Record<string, unknown> = {};

/** Returns the live collection: stored state if this browser has one, otherwise a fresh copy of the seed. */
export const getCollection = <T>(name: string, seed: T): T => {
    if (!(name in cache)) {
        cache[name] = readJson<T>(PREFIX + name) ?? structuredClone(seed);
    }
    // set above from this collection's own seed type: the name always stands for the same collection
    return cache[name] as T;
};

/** Persists a collection after a handler has changed it. */
export const saveCollection = (name: string): void => {
    if (name in cache) {
        storage.set(PREFIX + name, JSON.stringify(cache[name]));
    }
};

// --- collections shared with the ERP ---------------------------------------------------------

const SHARED_PREFIX = 'ego-demo:shared:';
ensureVersion(SHARED_PREFIX, SHARED_DATA_VERSION);

// Private data follows the shared data it was built on (CRM carts, delivery items, recent views point at shared
// orders): whenever the shared store is (re)created it gets a new generation id – here or in the ERP – and private
// data built on another generation is dropped, or a new order would inherit a deleted order's cart through a reused id.
// Private data that has no generation yet (stored before this check existed) adopts the current one.
const SHARED_GENERATION_KEY = `${SHARED_PREFIX}generation`;
const BUILT_ON_KEY = `${PREFIX}sharedGeneration`;
if (!storage.get(SHARED_GENERATION_KEY)) {
    storage.set(SHARED_GENERATION_KEY, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
}
const sharedGeneration = storage.get(SHARED_GENERATION_KEY);
const builtOn = storage.get(BUILT_ON_KEY);
if (builtOn && sharedGeneration && builtOn !== sharedGeneration) {
    storage.removeAll(PREFIX);
    storage.set(`${PREFIX}version`, String(DATA_VERSION));
}
if (sharedGeneration) storage.set(BUILT_ON_KEY, sharedGeneration);

/** A fresh copy of a shared collection (stored state, otherwise the seed); change it, then saveSharedCollection. */
export const getSharedCollection = <T>(name: string, seed: T): T => readJson<T>(SHARED_PREFIX + name) ?? structuredClone(seed);

/** Persists a shared collection after a handler has changed it. */
export const saveSharedCollection = <T>(name: string, items: T): void => {
    storage.set(SHARED_PREFIX + name, JSON.stringify(items));
};

// --- helpers ---------------------------------------------------------------------------------

/** Next free numeric id in a collection of records. */
export const nextId = (items: readonly { id: number | string | null }[]): number => items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;

/** Drops all CRM-private changes made in this browser (shared data is left to both apps). */
export const resetDemoData = (): void => {
    storage.removeAll(PREFIX);
    storage.set(`${PREFIX}version`, String(DATA_VERSION));
    Object.keys(cache).forEach((name) => delete cache[name]);
};
