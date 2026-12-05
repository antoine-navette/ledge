import type { components } from '../../../types.gen.ts';

type Schemas = components['schemas'];

// Every error code of the API, taken from the generated schemas, plus the frontend's own: NETWORK_ERROR when the API
// can't be reached, and ROUTE_NOT_FOUND for the router's 404 page. Their messages are in the translations
export type ErrorCode = Extract<Schemas[keyof Schemas], { code: string }>['code'] | 'NETWORK_ERROR' | 'ROUTE_NOT_FOUND';
