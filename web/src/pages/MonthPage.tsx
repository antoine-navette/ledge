import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { CircleCheck, Pencil, Trash2, X } from 'lucide-react';
import DateNavigator from '../components/DateNavigator';
import UpsertTransactionModal from '../modals/UpsertTransactionModal.tsx';
import DeleteTransactionModal from '../modals/DeleteTransactionModal.tsx';
import { getUserTransactions } from '../services/transaction.ts';
import { Transaction, type TransactionCategory } from '../entities/Transaction';
import ErrorPage from './ErrorPage.tsx';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import { monthPath, parseMonth, yearPath } from '../routes.ts';

// Records, so that a new type or category without its colors fails the build. Full class names, so that Tailwind finds
// them in the code
const TYPE_COLORS: Record<
    Transaction['kind']['type'],
    { background: string; heading: string; total: string; amount: string; button: string }
> = {
    income: {
        background: 'bg-green-50',
        heading: 'text-green-700',
        total: 'text-green-800',
        amount: 'text-green-700',
        button: 'bg-green-600 hover:bg-green-700',
    },
    expense: {
        background: 'bg-red-50',
        heading: 'text-red-700',
        total: 'text-red-800',
        amount: 'text-red-700',
        button: 'bg-red-600 hover:bg-red-700',
    },
    investment: {
        background: 'bg-violet-50',
        heading: 'text-violet-700',
        total: 'text-violet-800',
        amount: 'text-violet-700',
        button: 'bg-violet-600 hover:bg-violet-700',
    },
};

// The same colors as the category buttons of the upsert modal
const CATEGORY_BADGE_COLORS: Record<TransactionCategory, string> = {
    need: 'bg-blue-100 text-blue-700',
    want: 'bg-orange-100 text-orange-700',
};

const MonthPage = () => {
    const navigate = useNavigate();
    const { t, formatAmount, formatPlainDate, formatMonth, formatPercent } = useLocale();
    const params = useParams();

    const currentMonth = Temporal.Now.plainDateISO().toPlainYearMonth();
    // Before the hooks, which the early returns below can't precede: null when the URL isn't a month
    const month = parseMonth(params.month);

    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'success'; transactions: Transaction[] }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'loading' });

    // One modal at a time for the whole page. A new transaction needs its type, an existing one already has it
    const [modal, setModal] = useState<
        | { status: 'closed' }
        | { status: 'upsert'; type: Transaction['kind']['type']; transaction: Transaction | null }
        | { status: 'delete'; transaction: Transaction }
    >({ status: 'closed' });

    // A short confirmation of the last action. A new one replaces it, rather than piling up
    // The transaction is shown whole, enough to spot a typo in the amount or the day
    const [toast, setToast] = useState<{
        id: number;
        action: 'added' | 'updated' | 'deleted';
        transaction: Transaction;
    } | null>(null);

    useEffect(() => {
        if (!toast) return;

        const timeout = setTimeout(() => setToast(null), 6000);
        return () => clearTimeout(timeout);
    }, [toast]);

    // A string rather than the month, which is a new object on each render, so that it is only loaded when it changes
    const monthKey = month?.toString();

    useEffect(() => {
        // Not a month: the page shows an error below, with nothing to load
        if (monthKey === undefined) return;

        let ignore = false; // Permet d'ignorer les réponses des anciennes requêtes lorsque l'on change de page trop vite

        const fetchData = async () => {
            setState({ status: 'loading' });

            const [transactions, code] = await getUserTransactions(Temporal.PlainYearMonth.from(monthKey));
            if (ignore) return;
            if (code) {
                setState({ status: 'error', code });
                return;
            }

            setState({ status: 'success', transactions });
        };

        void fetchData();

        return () => {
            ignore = true;
        };
    }, [monthKey]);

    const handleUpsert = (transaction: Transaction) => {
        const isUpdate = state.status === 'success' && state.transactions.some((t) => t.id === transaction.id);
        setToast({ id: Date.now(), action: isUpdate ? 'updated' : 'added', transaction });

        setState((prev) => {
            if (prev.status !== 'success') return prev;

            return {
                status: 'success',
                transactions: prev.transactions.find((t) => t.id === transaction.id)
                    ? prev.transactions.map((t) => (t.id === transaction.id ? transaction : t))
                    : [...prev.transactions, transaction],
            };
        });
    };

    const handleDelete = (transaction: Transaction) => {
        setToast({ id: Date.now(), action: 'deleted', transaction });

        setState((prev) => {
            if (prev.status !== 'success') return prev;

            return { status: 'success', transactions: prev.transactions.filter((t) => t.id !== transaction.id) };
        });
    };

    // Not a month at all: this page doesn't exist. A real month out of range is a plausible navigation instead
    if (!month) {
        return <ErrorPage code="ROUTE_NOT_FOUND" />;
    }

    if (!Transaction.isSelectableYear(month.year)) {
        return <Navigate to="/" replace />;
    }

    if (!Transaction.isSelectableMonth(month)) {
        return <Navigate to={yearPath(month.year)} replace />;
    }

    const previousMonth = month.subtract({ months: 1 });
    const nextMonth = month.add({ months: 1 });

    // Empty until the month is loaded: only shown on success anyway
    const transactions = state.status === 'success' ? state.transactions : [];
    const incomes = transactions.filter((t) => t.kind.type === 'income').sort((a, b) => b.amount - a.amount);
    const expenses = transactions.filter((t) => t.kind.type === 'expense').sort((a, b) => b.amount - a.amount);
    const investments = transactions.filter((t) => t.kind.type === 'investment').sort((a, b) => b.amount - a.amount);
    const totalIncomes = incomes.reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = expenses.reduce((acc, t) => acc + t.amount, 0);
    const totalInvestments = investments.reduce((acc, t) => acc + t.amount, 0);
    // Investments aren't spent, so they don't lower it: their total is their column's
    const savings = totalIncomes - totalExpenses;

    // How the incomes split between needs, wants and savings, each as a share of the incomes: the savings one is the
    // savings rate. The bar is drawn against the incomes, or against the expenses when they exceed them, so that it
    // never overflows: the savings then have no segment, and their negative share is only written
    const totalNeeds = expenses
        .filter((t) => t.kind.type === 'expense' && t.kind.category === 'need')
        .reduce((acc, t) => acc + t.amount, 0);
    const totalWants = totalExpenses - totalNeeds;
    const barBase = Math.max(totalIncomes, totalExpenses);
    const shares = [
        { key: 'need', label: t.transaction.categories.need, amount: totalNeeds, color: 'bg-blue-500' },
        { key: 'want', label: t.transaction.categories.want, amount: totalWants, color: 'bg-orange-500' },
        { key: 'savings', label: t.month.savings, amount: savings, color: 'bg-green-500' },
    ];

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Ledge</h1>

            <DateNavigator
                label={formatMonth(month)}
                onPrev={() => navigate(monthPath(previousMonth))}
                onToday={() => navigate(monthPath(currentMonth))}
                onNext={() => navigate(monthPath(nextMonth))}
                isPrevDisabled={!Transaction.isSelectableMonth(previousMonth)}
                isTodayDisabled={month.equals(currentMonth)}
                isNextDisabled={!Transaction.isSelectableMonth(nextMonth)}
            />

            {state.status === 'loading' && <p className="text-gray-500">{t.common.loading}</p>}

            {state.status === 'error' && <p className="text-red-600">{t.errors.messages[state.code]}</p>}

            {state.status === 'success' && (
                <>
                    <div className="w-full max-w-6xl bg-white shadow-md rounded-lg p-4 mb-6 text-center">
                        <h3 className="text-xl font-semibold text-gray-800">{t.month.savings}</h3>
                        <p
                            className={`text-2xl font-bold ${savings > 0 ? 'text-green-900' : savings < 0 ? 'text-red-900' : 'text-black'}`}
                        >
                            {formatAmount(savings)}
                        </p>

                        {/* Without incomes, there's nothing to split: no share can be computed */}
                        {totalIncomes > 0 && (
                            <>
                                {/* Hidden from screen readers: the legend below gives the same values */}
                                <div
                                    aria-hidden="true"
                                    className="flex h-3 mt-4 rounded-full overflow-hidden bg-gray-100"
                                >
                                    {shares.map(
                                        (share) =>
                                            share.amount > 0 && (
                                                <div
                                                    key={share.key}
                                                    className={share.color}
                                                    style={{ width: `${(share.amount / barBase) * 100}%` }}
                                                />
                                            ),
                                    )}
                                </div>

                                <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 mt-2 text-sm text-gray-600">
                                    {shares.map((share) => (
                                        <span key={share.key} className="flex items-center gap-2">
                                            <span className={`size-2.5 rounded-full ${share.color}`} />
                                            {share.label}
                                            <span
                                                className={`font-semibold ${share.amount < 0 ? 'text-red-700' : 'text-gray-800'}`}
                                            >
                                                {formatPercent(share.amount / totalIncomes)}
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-6xl">
                        {(
                            [
                                { type: 'income', transactions: incomes, total: totalIncomes },
                                { type: 'expense', transactions: expenses, total: totalExpenses },
                                { type: 'investment', transactions: investments, total: totalInvestments },
                            ] as const
                        ).map((section) => {
                            const colors = TYPE_COLORS[section.type];
                            const texts = t.transaction.types[section.type];

                            return (
                                <div key={section.type} className="flex flex-col gap-3">
                                    <button
                                        onClick={() =>
                                            setModal({ status: 'upsert', type: section.type, transaction: null })
                                        }
                                        className={`${colors.button} text-white rounded-md px-4 py-3 text-sm shadow cursor-pointer transition select-none font-semibold flex items-center justify-center gap-2`}
                                    >
                                        + {texts.add}
                                    </button>

                                    <div
                                        className={`${colors.background} rounded-lg p-4 shadow-md flex flex-col transition-all`}
                                    >
                                        <div className="flex justify-between items-end mb-4 border-b pb-2 border-black/5">
                                            <h3 className={`text-lg font-bold ${colors.heading}`}>{texts.title}</h3>
                                            <p className={`font-semibold ${colors.total}`}>
                                                {formatAmount(section.total)}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            {section.transactions.length > 0 ? (
                                                section.transactions.map((transaction) => (
                                                    <div
                                                        key={transaction.id}
                                                        className="bg-white p-3 rounded-md shadow-sm border border-gray-100 hover:shadow-md transition"
                                                    >
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h4 className="text-gray-800 font-medium">
                                                                    {transaction.name}
                                                                </h4>

                                                                <p className="text-gray-400 text-xs mt-0.5">
                                                                    {formatPlainDate(transaction.date)}
                                                                </p>
                                                            </div>

                                                            <div className="flex flex-col items-end">
                                                                <p className={`font-bold ${colors.amount}`}>
                                                                    {formatAmount(transaction.amount)}
                                                                </p>

                                                                {transaction.kind.type === 'expense' && (
                                                                    <span
                                                                        className={`text-xs px-2 py-0.5 rounded-full mt-1 font-medium ${CATEGORY_BADGE_COLORS[transaction.kind.category]}`}
                                                                    >
                                                                        {
                                                                            t.transaction.categories[
                                                                                transaction.kind.category
                                                                            ]
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex justify-end gap-3 mt-3 pt-2 border-t border-gray-50">
                                                            <button
                                                                onClick={() =>
                                                                    setModal({
                                                                        status: 'upsert',
                                                                        type: transaction.kind.type,
                                                                        transaction,
                                                                    })
                                                                }
                                                                className="text-gray-400 hover:text-blue-600 transition cursor-pointer p-1"
                                                                aria-label={t.month.edit}
                                                            >
                                                                <Pencil size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setModal({ status: 'delete', transaction })
                                                                }
                                                                className="text-gray-400 hover:text-red-600 transition cursor-pointer p-1"
                                                                aria-label={t.month.delete}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-gray-400 text-sm text-center italic py-4">
                                                    {texts.empty}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {modal.status === 'upsert' && (
                        <UpsertTransactionModal
                            onClose={() => setModal({ status: 'closed' })}
                            transaction={modal.transaction}
                            type={modal.type}
                            month={month}
                            onUpsert={handleUpsert}
                        />
                    )}

                    {modal.status === 'delete' && (
                        <DeleteTransactionModal
                            onClose={() => setModal({ status: 'closed' })}
                            transaction={modal.transaction}
                            onDelete={handleDelete}
                        />
                    )}
                </>
            )}

            {/* Always rendered, so that screen readers announce each new message without moving the focus */}
            <div role="status" className="fixed bottom-4 inset-x-4 flex justify-center pointer-events-none">
                {toast && (
                    <div
                        key={toast.id}
                        className="flex items-start gap-3 bg-white border border-gray-200 rounded-lg shadow-lg px-4 py-3 text-sm pointer-events-auto"
                    >
                        <CircleCheck size={18} className="text-green-600 shrink-0" />
                        <div>
                            <p className="text-gray-800">
                                {t.month.toast[toast.action]}{' '}
                                <span className="font-medium">{toast.transaction.name}</span>
                            </p>
                            <p className="text-gray-500">
                                <span className={TYPE_COLORS[toast.transaction.kind.type].amount}>
                                    {formatAmount(toast.transaction.amount)}
                                </span>{' '}
                                {t.month.toast.date(formatPlainDate(toast.transaction.date))}
                                {/* Same badge as in the list, so the category can be checked without looking for the
                                    transaction there */}
                                {toast.transaction.kind.type === 'expense' && (
                                    <span
                                        className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BADGE_COLORS[toast.transaction.kind.category]}`}
                                    >
                                        {t.transaction.categories[toast.transaction.kind.category]}
                                    </span>
                                )}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setToast(null)}
                            className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
                            aria-label={t.common.close}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MonthPage;
