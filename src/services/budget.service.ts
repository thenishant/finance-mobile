import {api} from "./api";
import {unwrap} from "./base";

import {Budget, BudgetStatusItem, BudgetStatusResponse, UpsertBudgetInput,} from "../types/budget";

const BASE_URL = "/budgets";

/**
 * Prisma Decimal columns (amount, limit, spent, remaining)
 * serialise to JSON as strings, so they are coerced here
 * and the rest of the app only ever sees numbers.
 */
const toNumber = (value: unknown): number => {
    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeBudget = (budget: any): Budget => ({
    ...budget,
    amount: toNumber(budget?.amount),
});

const normalizeStatusItem = (
    item: any,
): BudgetStatusItem => ({
    ...item,
    limit: toNumber(item?.limit),
    spent: toNumber(item?.spent),
    remaining: toNumber(item?.remaining),
    percentUsed: toNumber(item?.percentUsed),
    alerts: item?.alerts ?? [],
});

export const budgetService = {

    async list(): Promise<Budget[]> {
        const res = await api.get(BASE_URL);

        return (unwrap<any[]>(res) ?? []).map(normalizeBudget);
    },

    async upsert(
        data: UpsertBudgetInput,
    ): Promise<Budget> {
        const res = await api.post(BASE_URL, data);

        return normalizeBudget(unwrap<any>(res));
    },

    async remove(
        categoryId: string,
    ): Promise<{ deleted: boolean }> {
        const res = await api.delete(
            `${BASE_URL}/${categoryId}`,
        );

        return unwrap<{ deleted: boolean }>(res);
    },

    async getStatus(
        year: number,
        month: number,
    ): Promise<BudgetStatusResponse> {
        const res = await api.get(
            `${BASE_URL}/status`,
            {
                params: {year, month},
            },
        );

        const data = unwrap<any>(res);

        return {
            year: data?.year ?? year,
            month: data?.month ?? month,
            budgets: (data?.budgets ?? []).map(
                normalizeStatusItem,
            ),
        };
    },
};
