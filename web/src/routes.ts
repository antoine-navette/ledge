// The periods in the pages' URLs (the month of the home page, the year of the statistics): read into values, and built
// back from them. Only their format: whether a period can be browsed is a rule of the transactions' dates. The month is
// written as in the API ("2026-12")

// From the URL: null when it isn't a year at all. Whether it can be browsed is checked apart, since a real year out of
// range is a plausible navigation rather than a wrong URL
export const parseYear = (year: string) => {
    if (!/^\d{4}$/.test(year)) return null;
    return Number(year);
};

// From the URL: null when it isn't a month at all, like parseYear. Strict, since Temporal alone would also take a full
// date ("2026-12-07") or a compact one ("202612")
export const parseMonth = (month: string) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return null;
    return Temporal.PlainYearMonth.from(month);
};

// In the query rather than the path, so that the home page stays at /, which its navigation link highlights. The
// current month is / alone, a month browsed to keeps its own URL, to share or reload, even when it is the current one
export const monthPath = (month: Temporal.PlainYearMonth) => `/?month=${month.toString()}`;

// The last 12 months without a year, a calendar year with one
export const statisticsPath = (year: number | null) => (year === null ? '/statistics' : `/statistics?year=${year}`);
