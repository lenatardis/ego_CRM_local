import { HttpResponse, delay, type HttpResponseResolver } from 'msw';
import { findDemoUserById, parseDemoToken, type CrmDemoUser } from '../data/demoUsers';
import { localizeResponse } from '../localize';

// Same path the API layer uses (src/api/apiConfig.js baseUrl, without the trailing slash).
export const API = '/api/v1';

// Small artificial latency so loaders behave as with a real server.
const LATENCY_MS = 250;

/** What MSW hands a resolver: request, path params, cookies. */
type MswInfo = Parameters<HttpResponseResolver>[0];
/** Path params: every route of the demo has single-segment params (`:id`), so each is one string. */
export type Params = Record<string, string>;
export type ResolverInfo = Omit<MswInfo, 'params'> & { params: Params };
export type AuthResolverInfo = ResolverInfo & { user: CrmDemoUser };
type Reply = Response | Promise<Response>;

// MSW types a param as `string | readonly string[]`; the array form only exists for repeated params (`:id+`)
const withParams = (info: MswInfo): ResolverInfo => info as ResolverInfo;

/** The JSON body of a request, in the shape the frontend sends it (the mock trusts its own frontend). */
export const jsonBody = <T>(request: Request): Promise<T> => request.json();

/** The demo user behind the request's bearer token, or null. */
export const getRequestUser = (request: Request): CrmDemoUser | null => {
    const header = request.headers.get('Authorization') || '';
    const id = header.startsWith('Bearer ') ? parseDemoToken(header.slice(7), 'access') : null;
    return id ? findDemoUserById(id) : null;
};

// Most API functions detect an expired token by `response.statusText === 'Unauthorized'`, some by status 401.
export const unauthorized = () =>
    HttpResponse.json(
        { detail: 'Given token not valid for any token type' },
        { status: 401, statusText: 'Unauthorized' },
    );

export const notFound = () => HttpResponse.json({ detail: 'Not found.' }, { status: 404, statusText: 'Not Found' });

/** Wraps a resolver: adds latency and rejects requests without a valid demo access token. */
export const withAuth = (resolver: (info: AuthResolverInfo) => Reply) => async (info: MswInfo): Promise<Response> => {
    await delay(LATENCY_MS);
    const user = getRequestUser(info.request);
    if (!user) return unauthorized();
    return localizeResponse(await resolver({ ...withParams(info), user }), info.request);
};

/** Adds latency only (for public endpoints: login, token refresh, client pages). */
export const withLatency = (resolver: (info: ResolverInfo) => Reply) => async (info: MswInfo): Promise<Response> => {
    await delay(LATENCY_MS);
    return localizeResponse(await resolver(withParams(info)), info.request);
};

export const isSet = (v: unknown): boolean => v !== undefined && v !== null && String(v).trim() !== '';

/** "true" / "false" query param -> boolean, anything else -> undefined. */
export const toBoolOrUndefined = (v: string | null): boolean | undefined => (v === 'true' ? true : v === 'false' ? false : undefined);

/** DRF-style page: { count, next, previous, results }. */
export const paginate = <T>(items: T[], page: unknown, pageSize: unknown) => {
    const size = Math.max(1, Number(pageSize) || 26);
    const current = Math.max(1, Number(page) || 1);
    const start = (current - 1) * size;
    return {
        count: items.length,
        next: start + size < items.length ? current + 1 : null,
        previous: current > 1 ? current - 1 : null,
        results: items.slice(start, start + size),
    };
};
