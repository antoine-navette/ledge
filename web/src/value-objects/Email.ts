// An email typed in a form, checked like the API's Email value object, which stays the reference: a value used by
// several screens (login, registration, password reset), so its rule lives once, under its own name. The fields
// lowercase it as it is typed and trim it before sending, so only its shape is left to check
export const Email = {
    validate: (email: string) => {
        if (email === '') return 'EMAIL_REQUIRED' as const;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'EMAIL_INVALID' as const;
        return null;
    },
};
