// Local demo users for the portfolio build (the original backend is unavailable).
// CRM users are the sales managers of the shared seed orders (src/mocks/shared/seed.ts, SEED_MANAGERS).
// Password is the same as in the ERP demo and satisfies the existing Profile validation (>=10 chars, uppercase).

import { SEED_MANAGERS } from '../shared/seed';

const DEMO_PASSWORD = 'DemoPass123';

/** GET users/ as account-slice.js reads it (first_name, photo, id, url), also the manager objects on orders. */
export interface CrmUserProfile {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    email: string;
    photo: string | null;
    url: string | null;
}

export interface CrmDemoUser {
    id: number;
    username: string;
    password: string;
    profile: CrmUserProfile;
}

export type TokenType = 'access' | 'refresh';

const makeUser = (id: number, username: string, first_name: string, last_name: string): CrmDemoUser => ({
    id,
    username,
    password: DEMO_PASSWORD,
    profile: {
        id,
        username,
        first_name,
        last_name,
        middle_name: '',
        email: `${username}@demo.local`,
        photo: null,
        url: null,
    },
});

export const DEMO_USERS = SEED_MANAGERS.map((m) => makeUser(m.id, m.username, m.first_name, m.last_name));

export const findDemoUserByCredentials = (username: string | undefined, password: string | undefined): CrmDemoUser | null =>
    DEMO_USERS.find((u) => u.username === username?.trim() && u.password === password) || null;

export const findDemoUserById = (id: number | string): CrmDemoUser | null =>
    DEMO_USERS.find((u) => String(u.id) === String(id)) || null;

export const makeDemoTokens = (id: number | string) => ({
    access: `demo-crm-access-${id}`,
    refresh: `demo-crm-refresh-${id}`,
});

/** User id from a demo token of the given type ('access' | 'refresh'), or null. */
export const parseDemoToken = (token: string | undefined, type: TokenType): string | null => {
    const match = new RegExp(`^demo-crm-${type}-(\\d+)$`).exec(token || '');
    return match ? match[1] : null;
};
