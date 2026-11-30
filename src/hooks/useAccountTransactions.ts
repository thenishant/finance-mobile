import {useAuth} from "./useAuth";
import {useQuery} from "@tanstack/react-query";

import {transactionService} from "../services/transaction.service";
import {Transaction} from "../types/transaction";

const ACTIVITY_LIMIT = 5;

/**
 * Uses the main transactions endpoint filtered by account, because it
 * returns each category's parent (needed for "parent • category").
 */
export const useAccountTransactions = (accountId: string) => {
    const {token} = useAuth();
    return useQuery<Transaction[]>({
        queryKey: ["account-activity", accountId],
        queryFn: async () => {
            const transactions = await transactionService.getAll({
                accountId,
                order: "desc",
            });
            return transactions.slice(0, ACTIVITY_LIMIT);
        },
        enabled: !!token && !!accountId
    });
};
