import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DateNavigator from '../components/DateNavigator';
import BreakdownBar from '../components/BreakdownBar.tsx';
import ErrorPage from './ErrorPage.tsx';
import { Transaction } from '../entities/Transaction.ts';
import { MonthlySummary } from '../entities/MonthlySummary.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { getMonthlySummaries } from '../services/transaction.ts';
import { useLocale } from '../hooks/useLocale.ts';
import { parseYear, statisticsPath } from '../routes.ts';

// The same colors as the month page. The bars take Tailwind's through the CSS variables it defines, since the chart
// draws in SVG rather than with classes, and the legend's dots take its classes
const CHART_COLORS: Record<'incomes' | 'needs' | 'wants' | 'investments', { fill: string; dot: string }> = {
    incomes: { fill: 'var(--color-green-500)', dot: 'bg-green-500' },
    needs: { fill: 'var(--color-blue-500)', dot: 'bg-blue-500' },
    wants: { fill: 'var(--color-orange-500)', dot: 'bg-orange-500' },
    investments: { fill: 'var(--color-violet-500)', dot: 'bg-violet-500' },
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
        { key: 'incomes', label: t.transaction.types.income.title, stackId: 'incomes' },
        { key: 'needs', label: t.transaction.categories.need, stackId: 'expenses' },
        { key: 'wants', label: t.transaction.categories.want, stackId: 'expenses' },
        { key: 'investments', label: t.transaction.types.investment.title, stackId: 'investments' },
    ] as const;

    // Empty months are drawn at zero, so that the gaps show
    const chartData = rows.map(({ month, summary }) => ({
        label: formatShortMonth(month),
        incomes: summary?.incomes ?? 0,
        needs: summary?.needs ?? 0,
        wants: summary?.wants ?? 0,
        investments: summary?.investments ?? 0,
    }));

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
                            squeezed */}
                        <div className="overflow-x-auto">
                            <div className="min-w-[640px]">
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                                        <YAxis tickFormatter={formatCompactAmount} tick={{ fontSize: 12 }} width={64} />
                                        {/* In the order of the series too, rather than sorted by name */}
                                        <Tooltip
                                            formatter={(value) => formatAmount(Number(value))}
                                            itemSorter={(item) =>
                                                series.findIndex((serie) => serie.key === item.dataKey)
                                            }
                                        />
                                        {/* A stack for each bar, needs and wants sharing the expenses' one: Recharts
                                            draws the stacks before the bars without one, so this keeps the order of the
                                            series */}
                                        {series.map((serie) => (
                                            <Bar
                                                key={serie.key}
                                                dataKey={serie.key}
                                                name={serie.label}
                                                stackId={serie.stackId}
                                                fill={CHART_COLORS[serie.key].fill}
                                            />
                                        ))}
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Ours rather than Recharts', which sorts its items by name: in the order of the other pages,
                            and wrapping like the breakdown's */}
                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 mt-2 text-sm text-gray-600">
                            {series.map((serie) => (
                                <span key={serie.key} className="flex items-center gap-2">
                                    <span className={`size-2.5 rounded-full ${CHART_COLORS[serie.key].dot}`} />
                                    {serie.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Scrolled inside the card's padding, like the chart: the text never touches its edges */}
                    <div className="bg-white shadow-md rounded-lg p-4">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-gray-600 border-b border-gray-200">
                                        <th className="text-left font-semibold py-2 pr-4">{t.statistics.month}</th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.types.income.title}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.categories.need}
                                        </th>
                                        <th className="text-right font-semibold py-2 px-2">
                                            {t.transaction.categories.want}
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
                                                <td className="py-2 pr-4">{formatShortMonth(month)}</td>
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
