import { useState } from 'react';
import { deleteTransaction } from '../services/transaction.ts';
import type { Transaction } from '../entities/Transaction';
import Modal from '../components/Modal.tsx';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

interface Props {
    onClose: () => void;
    transaction: Transaction;
    onDelete: (transaction: Transaction) => void;
}

const DeleteTransactionModal = ({ onClose, transaction, onDelete }: Props) => {
    const { t, formatAmount } = useLocale();

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    const handleDelete = async () => {
        setState({ status: 'loading' });

        const code = await deleteTransaction(transaction.id);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        onDelete(transaction);
        onClose();
    };

    return (
        <Modal onClose={onClose} title={t.deleteTransaction.title}>
            <p className="mb-6 text-gray-600">
                {t.deleteTransaction.confirmBefore} <strong>{transaction.name}</strong>{' '}
                {t.deleteTransaction.confirmAfter(formatAmount(transaction.amount))}
                <br />
                <span className="text-xs text-red-500">{t.deleteTransaction.irreversible}</span>
            </p>

            {state.status === 'error' && (
                <p className="text-sm text-red-500 mb-4 bg-red-50 p-2 rounded text-center">
                    {t.errors.messages[state.code]}
                </p>
            )}

            <div className="flex justify-end gap-3">
                <button
                    onClick={onClose}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md px-4 py-2 text-sm shadow-sm cursor-pointer transition select-none font-medium"
                    disabled={state.status === 'loading'}
                >
                    {t.common.cancel}
                </button>
                <button
                    onClick={handleDelete}
                    className="bg-red-600 hover:bg-red-700 text-white rounded-md px-4 py-2 text-sm shadow cursor-pointer transition select-none font-medium"
                    disabled={state.status === 'loading'}
                >
                    {state.status === 'loading' ? t.deleteTransaction.deleting : t.deleteTransaction.delete}
                </button>
            </div>
        </Modal>
    );
};

export default DeleteTransactionModal;
