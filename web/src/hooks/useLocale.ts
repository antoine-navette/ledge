import { useAuth } from '../contexts/AuthContext.ts';
import type { User } from '../entities/User.ts';
import type { CalendarDate } from '../entities/CalendarDate.ts';

// The browser's language, brought back to a supported locale: any French is fr-FR, American English is en-US, and
// anything else falls back to en-GB
const getBrowserLocale = (): User['preferences']['locale'] => {
    const language = navigator.language;
    if (language === 'fr' || language.startsWith('fr-')) return 'fr-FR';
    if (language === 'en-US') return 'en-US';
    return 'en-GB';
};

// The account's locale once signed in, the browser's before: nothing to store, it follows the session and the profile
export const useLocale = () => {
    const auth = useAuth();

    const locale = auth.user ? auth.user.preferences.locale : getBrowserLocale();
    // Amounts are only shown signed in, the euro is only a placeholder before
    const currency = auth.user ? auth.user.preferences.currency : 'EUR';

    // The separators and the place of the symbol come from the locale. narrowSymbol: $ rather than US$ or $US, since all
    // the amounts of an account share one currency, so there's nothing to tell apart
    const amountFormat = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol',
    });

    return {
        locale,
        // Amounts are in cents
        formatAmount: (cents: number) => amountFormat.format(cents / 100),
        // The symbol alone, for a label: taken from the same format, so that it matches the amounts
        currencySymbol: amountFormat.formatToParts(0).find((part) => part.type === 'currency')?.value ?? currency,
        // A comma in French, a dot in English: to write an amount the way the user would type it
        decimalSeparator: amountFormat.formatToParts(0.5).find((part) => part.type === 'decimal')?.value ?? '.',
        // An instant (a creation date), shown in the user's time zone
        formatDate: (date: Date) => new Intl.DateTimeFormat(locale).format(date),
        // A day without time zone: read as UTC, so that no time zone can move it to the day before or after
        formatCalendarDate: (date: CalendarDate) =>
            new Intl.DateTimeFormat(locale, { timeZone: 'UTC' }).format(
                new Date(Date.UTC(date.year, date.month - 1, date.day)),
            ),
    };
};
