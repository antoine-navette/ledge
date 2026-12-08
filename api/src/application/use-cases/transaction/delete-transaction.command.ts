import type { User } from '../../../domain/entities/user.js';
import type { Transaction } from '../../../domain/entities/transaction.js';
import type { TransactionRepository } from '../../../domain/repositories/transaction.repository.js';

export class DeleteTransactionCommand {
    constructor(private transactionRepository: TransactionRepository) {}

    execute = async (id: Transaction['id'], userId: User['id']) => {
        const transaction = await this.transactionRepository.findById(id);
        if (!transaction) return [null, 'TRANSACTION_NOT_FOUND'] as const;
        if (transaction.userId !== userId) return [null, 'TRANSACTION_NOT_OWNED'] as const;

        await this.transactionRepository.delete(transaction);

        return [transaction, null] as const;
    };
}
