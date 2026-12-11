import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import DateNavigator from '../components/DateNavigator';
import BreakdownBar from '../components/BreakdownBar.tsx';
import ErrorPage from './ErrorPage.tsx';
import { Transaction } from '../entities/Transaction.ts';
import { MonthlySummary } from '../entities/MonthlySummary.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { getMonthlySummaries } from '../services/transaction.ts';
import { useLocale } from '../hooks/useLocale.ts';
import { monthPath, parseYear, statisticsPath } from '../routes.ts';

// The same colors as the month page and the breakdown
const SERIES_COLORS: Record<'incomes' | 'needs' | 'wants' | 'investments', string> = {
    incomes: 'bg-green-500',
    needs: 'bg-blue-500',
    wants: 'bg-orange-500',
    investments: 'bg-violet-500',
};

// The step between two graduations of the chart: 1, 2 or 5 times a power of ten (500 €, 1 000 €, 2 000 €…), about a
// quarter of the highest bar, so that there are four or five of them. A cent at least, which amounts are counted in
const axisStep = (max: number) => {
    const rough = max / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 5, 10].map((factor) => factor * power).find((step) => step >= rough) ?? 10 * power;
    return Math.max(step, 1);
};

const StatisticsPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { t, formatAmount, formatCompactAmount, formatPercent, formatShortMonth } = useLocale();

    const currentMonth = Temporal.Now.plainDateISO().toPlainYearMonth();

    // Before the hooks, which the early returns below can't precede. No year is the last 12 months, a year is that
    // calendar year: null when it isn't a year at all
    const yearParam = searchParams.get('year');
    const year = yearParam === null ? null : parseYear(yearParam);
    const isPeriodValid = yearParam === null || (year !== null && Transaction.isSelectableYear(year));

    // Up to the current month at most: the months after it can't have any transaction yet
    const from =
        year === null ? currentMonth.subtract({ months: 11 }) : Temporal.PlainYearMonth.from({ year, month: 1 });
    const yearEnd = year === null ? currentMonth : Temporal.PlainYearMonth.from({ year, month: 12 });
    const to = Temporal.PlainYearMonth.compare(yearEnd, currentMonth) > 0 ? currentMonth : yearEnd;

    // The month of the chart whose amounts the legend shows: hovered with a mouse, tapped on a phone
    const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'success'; summaries: MonthlySummary[] }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'loading' });

    // Strings rather than the months, which are new objects on each render, so that the period is only loaded when it
    // changes
    const fromKey = from.toString();
    const toKey = to.toString();

    useEffect(() => {
        // Not a period that can be shown: the page shows an error or redirects below, with nothing to load
        if (!isPeriodValid) return;

        let ignore = false; // The answer of a period left in the meantime is ignored

        const fetchData = async () => {
            setState({ status: 'loading' });

            const [summaries, code] = await getMonthlySummaries(
                Temporal.PlainYearMonth.from(fromKey),
                Temporal.PlainYearMonth.from(toKey),
            );
            if (ignore) return;
            if (code) {
                setState({ status: 'error', code });
                return;
            }

            setState({ status: 'success', summaries });
        };

        void fetchData();

        return () => {
            ignore = true;
        };
    }, [isPeriodValid, fromKey, toKey]);

    // Not a year at all: this page doesn't exist. A real year out of range is a plausible navigation instead
    if (yearParam !== null && year === null) {
        return <ErrorPage code="ROUTE_NOT_FOUND" />;
    }

    if (!isPeriodValid) {
        return <Navigate to={statisticsPath(null)} replace />;
    }

    // Empty until the period is loaded: only shown on success anyway. Every month of the period is listed for the chart
    // and the table, while the totals and the averages only count the months received, which have transactions
    const summaries = state.status === 'success' ? state.summaries : [];
    const rows = MonthlySummary.withEmptyMonths(summaries, from, to);
    const totals = MonthlySummary.total(summaries);
    const savings = MonthlySummary.savings(totals);
    // Rounded to the cent, which amounts are counted in
    const average = (amount: number) => Math.round(amount / summaries.length);

    const cards = [
        { key: 'incomes', title: t.transaction.types.income.title, amount: totals.incomes, color: 'text-green-800' },
        {
            key: 'expenses',
            title: t.transaction.types.expense.title,
            amount: totals.needs + totals.wants,
            color: 'text-red-800',
        },
        {
            key: 'investments',
            title: t.transaction.types.investment.title,
            amount: totals.investments,
            color: 'text-violet-800',
        },
        {
            key: 'savings',
            title: t.month.savings,
            amount: savings,
            color: savings > 0 ? 'text-green-900' : savings < 0 ? 'text-red-900' : 'text-black',
        },
    ];

    // Incomes, needs, wants, investments: the order of the other pages
    const series = [
        { key: 'incomes', label: t.transaction.types.income.title },
        { key: 'needs', label: t.transaction.categoryTotals.need },
        { key: 'wants', label: t.transaction.categoryTotals.want },
        { key: 'investments', label: t.transaction.types.investment.title },
    ] as const;

    // Three bars a month: the incomes, the expenses with their wants stacked over their needs, and the investments. Each
    // bar lists its segments from top to bottom. Empty months have none, so that the gaps show
    const chartMonths = rows.map(({ month, summary }) => ({
        key: month.toString(),
        month,
        label: formatShortMonth(month),
        summary,
        bars: [
            [{ key: 'incomes', amount: summary?.incomes ?? 0 }],
            [
                { key: 'wants', amount: summary?.wants ?? 0 },
                { key: 'needs', amount: summary?.needs ?? 0 },
            ],
            [{ key: 'investments', amount: summary?.investments ?? 0 }],
        ] as const,
    }));
    // Rounded up to a whole number of steps, so that the top graduation is the top of the chart
    const highestBar = Math.max(
        ...chartMonths.flatMap(({ bars }) => bars.map((segments) => segments.reduce((acc, s) => acc + s.amount, 0))),
    );
    const step = axisStep(highestBar);
    const chartTop = Math.ceil(highestBar / step) * step;
    const graduations = Array.from({ length: chartTop / step + 1 }, (_, index) => index * step);
    const toHeight = (amount: number) => `${(amount / chartTop) * 100}%`;
    const selected = chartMonths.find((chartMonth) => chartMonth.key === selectedMonth) ?? null;

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Ledge</h1>

            <div className="flex gap-2 mb-6">
                {[
                    {
                        key: 'last-12-months',
                        label: t.statistics.lastTwelveMonths,
                        year: null,
                        isActive: year === null,
                    },
                    { key: 'by-year', label: t.statistics.byYear, year: currentMonth.year, isActive: year !== null },
                ].map((period) => (
                    <button
                        key={period.key}
                        onClick={() => navigate(statisticsPath(period.year))}
                        disabled={period.isActive}
                        className={`px-4 py-2 rounded-full text-sm font-medium select-none transition ${
                            period.isActive
                                ? 'bg-blue-600 text-white cursor-default'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 cursor-pointer'
                        }`}
                    >
                        {period.label}
                    </button>
                ))}
            </div>

            {year !== null && (
                <DateNavigator
                    label={String(year)}
                    onPrev={() => navigate(statisticsPath(year - 1))}
                    onToday={() => navigate(statisticsPath(currentMonth.year))}
                    onNext={() => navigate(statisticsPath(year + 1))}
                    isPrevDisabled={!Transaction.isSelectableYear(year - 1)}
                    isTodayDisabled={year === currentMonth.year}
                    isNextDisabled={!Transaction.isSelectableYear(year + 1)}
                />
            )}

            {state.status === 'loading' && <p className="text-gray-500">{t.common.loading}</p>}

            {state.status === 'error' && <p className="text-red-600">{t.errors.messages[state.code]}</p>}

            {state.status === 'success' && summaries.length === 0 && (
                <p className="text-gray-500">{t.statistics.empty}</p>
            )}

            {state.status === 'success' && summaries.length > 0 && (
                <div className="flex flex-col gap-6 w-full max-w-6xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {cards.map((card) => (
                            <div key={card.key} className="bg-white shadow-md rounded-lg p-4 text-center">
                                <h3 className="text-lg font-semibold text-gray-800">{card.title}</h3>
                                <p className={`text-2xl font-bold ${card.color}`}>{formatAmount(card.amount)}</p>
                                <p className="text-sm text-gray-500">
                                    {t.statistics.average(formatAmount(average(card.amount)))}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="text-sm text-gray-500 text-center -mt-3">
                        {t.statistics.averagesHint(summaries.length)}
                    </p>

                    <div className="bg-white shadow-md rounded-lg p-4 text-center">
                        <h3 className="text-xl font-semibold text-gray-800">{t.statistics.breakdown}</h3>
                        <BreakdownBar incomes={totals.incomes} needs={totals.needs} wants={totals.wants} />
                    </div>

                    <div className="bg-white shadow-md rounded-lg p-4">
                        <h3 className="text-xl font-semibold text-gray-800 text-center mb-4">{t.statistics.byMonth}</h3>

                        {/* Wide enough for every month to stay readable: scrolled sideways on a phone rather than
                            squeezed. Hidden from screen readers: the table below gives the same amounts. Padded at
                            the top for the half of the top graduation's label that sits above the chart, which the
                            scrolling would cut otherwise */}
                        <div aria-hidden="true" className="overflow-x-auto">
                            <div className="min-w-[640px] pt-2">
                                <div className="flex">
                                    <div className="relative w-16 h-64 shrink-0">
                                        {graduations.map((graduation) => (
                                            <span
                                                key={graduation}
                                                className="absolute right-2 translate-y-1/2 text-xs text-gray-500"
                                                style={{ bottom: toHeight(graduation) }}
                                            >
                                                {formatCompactAmount(graduation)}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="relative flex-1 h-64 border-b border-gray-300">
                                        {graduations.map((graduation) => (
                                            <div
                                                key={graduation}
                                                className="absolute inset-x-0 border-t border-dashed border-gray-200"
                                                style={{ bottom: toHeight(graduation) }}
                                            />
                                        ))}

                                        <div className="absolute inset-0 flex">
                                            {chartMonths.map((chartMonth) => (
                                                <div
                                                    key={chartMonth.key}
                                                    onMouseEnter={() => setSelectedMonth(chartMonth.key)}
                                                    onMouseLeave={() => setSelectedMonth(null)}
                                                    // A click on the selected month opens its page. With a mouse,
                                                    // hovering has already selected it: one click is enough. On a
                                                    // phone, the first tap selects it, the second opens it
                                                    onClick={() =>
                                                        chartMonth.key === selectedMonth
                                                            ? navigate(monthPath(chartMonth.month))
                                                            : setSelectedMonth(chartMonth.key)
                                                    }
                                                    className={`flex-1 flex items-end justify-center gap-0.5 px-1 cursor-pointer transition ${
                                                        chartMonth.key === selectedMonth ? 'bg-gray-100' : ''
                                                    }`}
                                                >
                                                    {chartMonth.bars.map((segments, index) => (
                                                        <div
                                                            key={index}
                                                            className="w-1/4 h-full flex flex-col justify-end"
                                                        >
                                                            {/* The bar's total height, split between its segments in
                                                                proportion to their amounts */}
                                                            <div
                                                                className="flex flex-col rounded-t-sm overflow-hidden"
                                                                style={{
                                                                    height: toHeight(
                                                                        segments.reduce((acc, s) => acc + s.amount, 0),
                                                                    ),
                                                                }}
                                                            >
                                                                {segments.map((segment) => (
                                                                    <div
                                                                        key={segment.key}
                                                                        className={SERIES_COLORS[segment.key]}
                                                                        style={{ flexGrow: segment.amount }}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex ml-16 mt-1">
                                    {chartMonths.map((chartMonth) => (
                                        <span key={chartMonth.key} className="flex-1 text-center text-xs text-gray-500">
                                            {chartMonth.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Also the amounts of the selected month, rather than a tooltip: nothing to position, and
                            readable with a finger on a phone. Without its name, which its column already shows */}
                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 mt-3 text-sm text-gray-600">
                            {series.map((serie) => (
                                <span key={serie.key} className="flex items-center gap-2">
                                    <span className={`size-2.5 rounded-full ${SERIES_COLORS[serie.key]}`} />
                                    {serie.label}
                                    {selected && (
                                        <span className="font-semibold text-gray-800">
                                            {formatAmount(selected.summary?.[serie.key] ?? 0)}
                                        </span>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Scrolled inside the card's padding, like the chart: the text never touches its edges */}
                    <div className="bg-white shadow-md rounded-lg p-4">
                        <div className="overflow-x-auto">
                            {/* On one line: the table scrolls sideways anyway */}
                            <table className="w-full text-sm whitespace-nowrap">
                                <thead>
                                    <tr className="text-gray-600 border-b border-gray-200">
                                        <th className="text-left font-semibold py-2 pr-4">{t.statistics.month}</th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.types.income.title}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.categoryTotals.need}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.categoryTotals.want}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.types.investment.title}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">{t.month.savings}</th>
                                        <th className="text-right font-semibold py-2 pl-2">
                                            {t.statistics.savingsRate}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(({ month, summary }) => {
                                        const monthSavings = summary ? MonthlySummary.savings(summary) : null;

                                        return (
                                            <tr
                                                key={month.toString()}
                                                className={`border-b border-gray-100 last:border-0 ${summary ? 'text-gray-800' : 'text-gray-400'}`}
                                            >
                                                <td className="py-2 pr-4">
                                                    <Link
                                                        to={monthPath(month)}
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        {formatShortMonth(month)}
                                                    </Link>
                                                </td>
                                                {/* A month without transactions has nothing to show, rather than zeros */}
                                                {summary && monthSavings !== null ? (
                                                    <>
                                                        <td className="text-right py-2 px-2">
                                                            {formatAmount(summary.incomes)}
                                                        </td>
                                                        <td className="text-right py-2 px-2">
                                                            {formatAmount(summary.needs)}
                                                        </td>
                                                        <td className="text-right py-2 px-2">
                                                            {formatAmount(summary.wants)}
                                                        </td>
                                                        <td className="text-right py-2 px-2">
                                                            {formatAmount(summary.investments)}
                                                        </td>
                                                        <td
                                                            className={`text-right py-2 px-2 font-semibold ${monthSavings < 0 ? 'text-red-700' : ''}`}
                                                        >
                                                            {formatAmount(monthSavings)}
                                                        </td>
                                                        <td className="text-right py-2 pl-2">
                                                            {summary.incomes > 0
                                                                ? formatPercent(monthSavings / summary.incomes)
                                                                : '—'}
                                                        </td>
                                                    </>
                                                ) : (
                                                    <td colSpan={6} className="text-right py-2 pl-2">
                                                        —
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StatisticsPage;
