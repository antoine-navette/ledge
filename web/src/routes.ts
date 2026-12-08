// The URLs of the year and month pages: read into values, and built back from them. Only their format: whether a period
// can be browsed is a rule of the transactions' dates

// From the URL: null when it isn't a year at all. Whether it can be browsed is checked apart, since a real year out of
// range is a plausible navigation rather than a wrong URL
export const parseYear = (year: string | undefined) => {
    if (!/^\d{4}$/.test(year ?? '')) return null;
    return Number(year);
};

// From the URL: null when it isn't a month at all, like parseYear
export const parseMonth = (year: string | undefined, month: string | undefined) => {
    const parsedYear = parseYear(year);
    if (parsedYear === null || !/^\d{1,2}$/.test(month ?? '')) return null;

    const parsedMonth = Number(month);
    if (parsedMonth < 1 || parsedMonth > 12) return null;

    return Temporal.PlainYearMonth.from({ year: parsedYear, month: parsedMonth });
};

export const yearPath = (year: number) => `/${year}`;

export const monthPath = (month: Temporal.PlainYearMonth) => `/${month.year}/${String(month.month).padStart(2, '0')}`;
