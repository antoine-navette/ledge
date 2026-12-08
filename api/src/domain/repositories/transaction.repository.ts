import type { Transaction } from '../entities/transaction.js';

export interface TransactionRepository {
    create: (transaction: Transaction) => Promise<void>;
    findByUserIdAndMonth: (userId: Transaction['userId'], month: Temporal.PlainYearMonth) => Promise<Transaction[]>;
    findById: (id: Transaction['id']) => Promise<Transaction | null>;
    save: (transaction: Transaction) => Promise<void>;
    delete: (transaction: Transaction) => Promise<void>;
}
