export type BudgetStatusLevel =
    | "OK"
    | "APPROACHING"
    | "EXCEEDED";

export type BudgetAlertLevel =
    | "APPROACHING"
    | "EXCEEDED";

export interface BudgetCategory {
    id: string;
    name: string;
    parentId: string | null;
}

export interface Budget {
    id: string;
    userId: string;
    categoryId: string;
    amount: number;
    createdAt: string;
    updatedAt: string;
    category: BudgetCategory;
}

export interface BudgetAlert {
    id: string;
    userId: string;
    categoryId: string;
    year: number;
    month: number;
    level: BudgetAlertLevel;
    triggeredAt: string;
}

export interface BudgetStatusItem {
    categoryId: string;
    categoryName: string;
    limit: number;
    spent: number;
    remaining: number;
    percentUsed: number;
    status: BudgetStatusLevel;
    alerts: BudgetAlert[];
}

export interface BudgetStatusResponse {
    year: number;
    month: number;
    budgets: BudgetStatusItem[];
}

export interface UpsertBudgetInput {
    categoryId: string;
    amount: number;
}
