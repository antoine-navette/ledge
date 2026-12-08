import type { User } from '../../../domain/entities/user.js';
import type { TransactionRepository } from '../../../domain/repositories/transaction.repository.js';

export class GetUserTransactionsQuery {
    constructor(private transactionRepository: TransactionRepository) {}

    execute = async (userId: User['id'], month: Temporal.PlainYearMonth) => {
        return await this.transactionRepository.findByUserIdAndMonth(userId, month);
    };
}
