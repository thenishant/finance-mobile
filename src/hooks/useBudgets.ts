import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";

import {budgetService} from "../services/budget.service";
import {UpsertBudgetInput} from "../types/budget";
import {useAuth} from "./useAuth";

export const BUDGETS_QUERY_KEY = ["budgets"] as const;

/**
 * Spend counts toward budgets, so anything that changes a
 * budget must also refresh the screens showing category
 * spend.
 */
const invalidateBudgetViews = (
    queryClient: ReturnType<typeof useQueryClient>,
) =>
    Promise.all([
        queryClient.invalidateQueries({
            queryKey: BUDGETS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({
            queryKey: ["analytics"],
        }),
    ]);

export const useBudgets = () => {
    const {token} = useAuth();

    return useQuery({
        queryKey: [...BUDGETS_QUERY_KEY, "list"],
        queryFn: budgetService.list,
        enabled: !!token,
    });
};

export const useBudgetStatus = (
    year: number,
    month: number,
) => {
    const {token} = useAuth();

    return useQuery({
        queryKey: [
            ...BUDGETS_QUERY_KEY,
            "status",
            year,
            month,
        ],
        queryFn: () =>
            budgetService.getStatus(year, month),
        enabled: !!token,
    });
};

export const useUpsertBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpsertBudgetInput) =>
            budgetService.upsert(data),

        onSuccess: () =>
            invalidateBudgetViews(queryClient),
    });
};

export const useDeleteBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (categoryId: string) =>
            budgetService.remove(categoryId),

        onSuccess: () =>
            invalidateBudgetViews(queryClient),
    });
};
