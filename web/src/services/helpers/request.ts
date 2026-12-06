let unauthorizedCallback: (() => void) | null = null;

// The session can disappear while the app is open (logged out in another tab, expired, deleted on the server): an
// UNAUTHORIZED code always means it's gone, whatever the route. Registered by the AuthProvider, which logs the user out
export const onUnauthorized = (callback: () => void) => {
    unauthorizedCallback = callback;

    return () => {
        unauthorizedCallback = null;
    };
};

// Every service goes through it, and gets either the data or an error code, never both nor neither, then maps the data
// itself. A request that never reached the API, or got an answer that didn't come from it, is a NETWORK_ERROR.
//
// UNAUTHORIZED is never returned: the AuthProvider logs the user out, and the promise never settles, since the page that
// awaits it is about to be unmounted. Returning the code instead would let the page react to it (show an error) after
// the logout already took over. The code is checked rather than the status: a 401 on login means wrong credentials
// (CREDENTIALS_INVALID), not a lost session
export const request = async <T, E extends { code: string }>(
    // Looser than openapi-fetch's union of data or error, from which TypeScript would infer T and E with undefined
    call: Promise<{ data?: T; error?: E }>,
): Promise<readonly [T, null] | readonly [null, Exclude<E['code'], 'UNAUTHORIZED'> | 'NETWORK_ERROR']> => {
    const response = await call.catch(() => null);
    if (!response) return [null, 'NETWORK_ERROR'];

    // openapi-fetch sets exactly one of them, which the loose type above no longer says
    if (!response.error) return [response.data as T, null];

    // Comparing a generic code doesn't narrow its type, hence the cast
    const code = response.error.code;
    if (code !== 'UNAUTHORIZED') return [null, code as Exclude<E['code'], 'UNAUTHORIZED'>];

    unauthorizedCallback?.();
    return new Promise<never>(() => {});
};
