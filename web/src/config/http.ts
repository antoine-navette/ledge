import createClient from 'openapi-fetch';
import type { paths } from '../../types.gen.ts';

// Fail fast instead of letting a request hang on a bad network: services report it as a NETWORK_ERROR
const TIMEOUT = 10_000;

export const http = createClient<paths>({
    baseUrl: '/api',
    fetch: (request) => fetch(request, { signal: AbortSignal.timeout(TIMEOUT) }),
});

http.use({
    onResponse: ({ response }) => {
        // The API answers every request with JSON, except 204 No Content: anything else didn't come from it (e.g. a
        // proxy error page while the API is down) and carries no error code, so treat it like an unreachable API and let
        // services report a NETWORK_ERROR
        if (response.status !== 204 && !response.headers.get('content-type')?.includes('application/json')) {
            throw new Error(`Unexpected non-JSON ${response.status} response`);
        }
    },
});
