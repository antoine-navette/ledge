import type { User } from '../../../domain/entities/user.js';
import type { TransactionRepository } from '../../../domain/repositories/transaction.repository.js';
import { Transaction } from '../../../domain/entities/transaction.js';
import type { IdGenerator } from '../../../domain/ports/id-generator.js';

export class CreateTransactionCommand {
    constructor(
        private transactionRepository: TransactionRepository,
        private idGenerator: IdGenerator,
    ) {}

    execute = async (
        userId: User['id'],
        name: string,
        amount: number,
        kind: Transaction['kind'],
        date: Temporal.PlainDate,
    ) => {
        const now = new Date();

        const [transaction, code] = Transaction.create(
            this.idGenerator.generate() as Transaction['id'],
            userId,
            name,
            amount,
            kind,
            date,
            now,
        );
        if (code) return [null, code] as const;

        await this.transactionRepository.create(transaction);

        return [transaction, null] as const;
    };
}
