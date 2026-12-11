import { http } from '../config/http.ts';
import type { Transaction } from '../entities/Transaction.ts';
import { TransactionMapper } from '../mappers/TransactionMapper.ts';
import { MonthlySummaryMapper } from '../mappers/MonthlySummaryMapper.ts';
import { request } from './helpers/request.ts';

export const createTransaction = async (
    name: string,
    amount: number,
    kind: Transaction['kind'],
    date: Temporal.PlainDate,
) => {
    const [data, code] = await request(
        http.POST('/transactions', { body: { name, amount, kind, date: date.toString() } }),
    );
    if (code) return [null, code] as const;

    return [TransactionMapper.toEntity(data), null] as const;
};

export const getUserTransactions = async (month: Temporal.PlainYearMonth) => {
    const [data, code] = await request(http.GET('/transactions', { params: { query: { month: month.toString() } } }));
    if (code) return [null, code] as const;

    return [data.map(TransactionMapper.toEntity), null] as const;
};

// Both months included. Only the months with at least one transaction: the others are empty
export const getMonthlySummaries = async (from: Temporal.PlainYearMonth, to: Temporal.PlainYearMonth) => {
    const [data, code] = await request(
        http.GET('/transactions/monthly-summaries', {
            params: { query: { from: from.toString(), to: to.toString() } },
        }),
    );
    if (code) return [null, code] as const;

    return [data.map(MonthlySummaryMapper.toEntity), null] as const;
};

export const updateTransaction = async (
    id: Transaction['id'],
    name: string,
    amount: number,
    kind: Transaction['kind'],
    date: Temporal.PlainDate,
) => {
    const [data, code] = await request(
        http.PUT('/transactions/{id}', {
            params: { path: { id } },
            body: { name, amount, kind, date: date.toString() },
        }),
    );
    if (code) return [null, code] as const;

    return [TransactionMapper.toEntity(data), null] as const;
};

export const deleteTransaction = async (id: Transaction['id']) => {
    const [, code] = await request(http.DELETE('/transactions/{id}', { params: { path: { id } } }));
    return code;
};
