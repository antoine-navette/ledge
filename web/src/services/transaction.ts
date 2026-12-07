import { http } from '../config/http.ts';
import type { Transaction } from '../entities/Transaction.ts';
import type { CalendarDate } from '../value-objects/CalendarDate.ts';
import { TransactionMapper } from '../mappers/TransactionMapper.ts';
import { request } from './helpers/request.ts';

export const createTransaction = async (
    name: string,
    amount: number,
    kind: Transaction['kind'],
    date: CalendarDate,
) => {
    const [data, code] = await request(http.POST('/transactions', { body: { name, amount, kind, date } }));
    if (code) return [null, code] as const;

    return [TransactionMapper.toEntity(data), null] as const;
};

export const getUserTransactions = async (year: number, month: number) => {
    const [data, code] = await request(http.GET('/transactions', { params: { query: { year, month } } }));
    if (code) return [null, code] as const;

    return [data.map(TransactionMapper.toEntity), null] as const;
};

export const updateTransaction = async (
    id: Transaction['id'],
    name: string,
    amount: number,
    kind: Transaction['kind'],
    date: CalendarDate,
) => {
    const [data, code] = await request(
        http.PUT('/transactions/{id}', { params: { path: { id } }, body: { name, amount, kind, date } }),
    );
    if (code) return [null, code] as const;

    return [TransactionMapper.toEntity(data), null] as const;
};

export const deleteTransaction = async (id: Transaction['id']) => {
    const [, code] = await request(http.DELETE('/transactions/{id}', { params: { path: { id } } }));
    return code;
};
