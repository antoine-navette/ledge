import { useLocale } from '../hooks/useLocale.ts';

interface Props {
    incomes: number;
    needs: number;
    wants: number;
}

// How the incomes split between needs, wants and savings, each as a share of the incomes: the savings one is the savings
// rate. The bar is drawn against the incomes, or against the expenses when they exceed them, so that it never
// overflows: the savings then have no segment, and their negative share is only written. Nothing without incomes, since
// there's nothing to split
const BreakdownBar = ({ incomes, needs, wants }: Props) => {
    const { t, formatPercent } = useLocale();

    if (incomes <= 0) return null;

    const savings = incomes - needs - wants;
    const base = Math.max(incomes, needs + wants);
    const shares = [
        { key: 'need', label: t.transaction.categoryTotals.need, amount: needs, color: 'bg-blue-500' },
        { key: 'want', label: t.transaction.categoryTotals.want, amount: wants, color: 'bg-orange-500' },
        { key: 'savings', label: t.month.savings, amount: savings, color: 'bg-green-500' },
    ];

    return (
        <>
            {/* Hidden from screen readers: the legend below gives the same values */}
            <div aria-hidden="true" className="flex h-3 mt-4 rounded-full overflow-hidden bg-gray-100">
                {shares.map(
                    (share) =>
                        share.amount > 0 && (
                            <div
                                key={share.key}
                                className={share.color}
                                style={{ width: `${(share.amount / base) * 100}%` }}
                            />
                        ),
                )}
            </div>

            <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 mt-2 text-sm text-gray-600">
                {shares.map((share) => (
                    <span key={share.key} className="flex items-center gap-2">
                        <span className={`size-2.5 rounded-full ${share.color}`} />
                        {share.label}
                        <span className={`font-semibold ${share.amount < 0 ? 'text-red-700' : 'text-gray-800'}`}>
                            {formatPercent(share.amount / incomes)}
                        </span>
                    </span>
                ))}
            </div>
        </>
    );
};

export default BreakdownBar;
