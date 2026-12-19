import z from 'zod';

// The token of an Authorization: Bearer header, read without its prefix. A link's token is a credential: it travels in
// this header, which no log keeps, never in the URL (the access logs keep it) nor in the body. Only its shape is checked
// here, the token itself by the use case, through the hash it looks up
export const bearerTokenSchema = z
    .string()
    .startsWith('Bearer ')
    .transform((value) => value.slice('Bearer '.length));
