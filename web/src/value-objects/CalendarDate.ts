// A day of the calendar, without time nor time zone, like in the API. month goes from 1 to 12, unlike Date's 0 to 11
export type CalendarDate = Readonly<{
    year: number;
    month: number;
    day: number;
}>;

// A month of the calendar, as in the /:year/:month routes. A full CalendarDate is one too
type Month = Pick<CalendarDate, 'year' | 'month'>;

// The first year that can be browsed. The last one is the current year: nothing can be added in the future
const MIN_YEAR = 1970;

// Everything that handles the calendar goes through here, so that pages never compute on years, months and days
// themselves
export const CalendarDate = {
    // Read in local time, which is the user's
    today: (): CalendarDate => {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    },

    // From the URL: null when it isn't a year at all. Whether it can be browsed is checked apart, since a real year out
    // of range is a plausible navigation rather than a wrong URL
    parseYear: (year: string | undefined) => {
        if (!/^\d{4}$/.test(year ?? '')) return null;
        return Number(year);
    },

    // From the URL: null when it isn't a month at all, like parseYear
    parseMonth: (year: string | undefined, month: string | undefined): Month | null => {
        const parsedYear = CalendarDate.parseYear(year);
        if (parsedYear === null || !/^\d{1,2}$/.test(month ?? '')) return null;

        const parsedMonth = Number(month);
        if (parsedMonth < 1 || parsedMonth > 12) return null;

        return { year: parsedYear, month: parsedMonth };
    },

    isSelectableYear: (year: number) => year >= MIN_YEAR && year <= CalendarDate.today().year,

    // Within the browsable years, and not in the future
    isSelectableMonth: (date: Month) => {
        const today = CalendarDate.today();
        if (!CalendarDate.isSelectableYear(date.year)) return false;
        return date.year < today.year || date.month <= today.month;
    },

    // Today in the current month, the last day of the month otherwise (day 0 of the next one)
    lastSelectableDay: (date: Month) => {
        const today = CalendarDate.today();
        if (CalendarDate.isSameMonth(date, today)) return today.day;
        return new Date(Date.UTC(date.year, date.month, 0)).getUTCDate();
    },

    isSameMonth: (a: Month, b: Month) => a.year === b.year && a.month === b.month,

    previousMonth: (date: Month): Month =>
        date.month === 1 ? { year: date.year - 1, month: 12 } : { year: date.year, month: date.month - 1 },

    nextMonth: (date: Month): Month =>
        date.month === 12 ? { year: date.year + 1, month: 1 } : { year: date.year, month: date.month + 1 },

    yearPath: (year: number) => `/${year}`,

    monthPath: (date: Month) => `/${date.year}/${String(date.month).padStart(2, '0')}`,
};
