const ACCESS_TOKEN = 'accessEgoToken';
const REFRESH_TOKEN = 'refreshEgoToken';

// Demo build: localStorage throws when the browser blocks site data – a failed read counts as "not logged in",
// a failed write is skipped (src/mocks/shared/storageCheck.ts shows a notice in that case anyway)
const read = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};
const write = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch { /* storage blocked */ }
};
const remove = (key) => {
    try {
        localStorage.removeItem(key);
    } catch { /* storage blocked */ }
};

export const setTokens = (access, refresh) => {
    write(ACCESS_TOKEN, access);
    write(REFRESH_TOKEN, refresh);
}

export const removeAuthTokens = async () => {
    remove(ACCESS_TOKEN);
    remove(REFRESH_TOKEN);
}

export const setNewAccessToken = async (token) => {
    write(ACCESS_TOKEN, token)
}

export const getAccessToken = () => {
    return read(ACCESS_TOKEN);
};

export const getRefreshToken = () => {
    return read(REFRESH_TOKEN);
};
