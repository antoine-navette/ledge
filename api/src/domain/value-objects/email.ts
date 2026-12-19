// An email address, as the app accepts it. Behaves like a standard type: building an invalid one throws, as a bug
// guard only, since the request's schema checks it first (see isValid)
export class Email {
    // Never set at runtime: only makes the class nominal, so a plain string can't be passed off as an Email
    declare private readonly brand: 'Email';

    constructor(private readonly value: string) {
        if (!Email.isValid(value)) throw new RangeError(`Invalid email: ${value}`);
    }

    // Strict on purpose: the email must already be lowercase (and whitespace is rejected), so what is stored is exactly
    // what clients send, at registration as well as at login. Minimal otherwise: the link sent to it is what proves it
    // exists. Making it stricter would need a migration, as the stored emails are rebuilt through it
    static isValid = (value: string) => value === value.toLowerCase() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    toString = () => this.value;

    // Two Emails are two objects, so === tells whether they are the same object, not the same address
    equals = (other: Email) => this.value === other.value;
}
