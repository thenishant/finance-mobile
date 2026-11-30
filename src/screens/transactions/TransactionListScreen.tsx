import React, {useState} from "react";

import {useNavigation} from "@react-navigation/native";

import {TransactionFilters, TransactionSortBy,} from "../../services/transaction.service";

import {useGroupedTransactions} from "../../hooks/useGroupedTransactions";
import {useTransactions} from "../../hooks/useTransctions";

import {Transaction, TRANSACTION_TYPES_LABELS,} from "../../types/transaction";

import {TransactionList} from "./components/TransactionsList";

import BottomSheet from "../../components/common/BottomSheet";

import {AppScreen, ScreenHeader} from "../../ui";

import {TransactionFilterSection} from "./components/TransactionFilterSection";
import {TransactionSortSection} from "./components/TransactionSortSection";

import {SortOption} from "../../components/common/ui";

import {useMonthStore} from "../../stores/useMonthStore";
import MonthSelector from "../../components/common/ui/MonthSelector";
import {useAccounts} from "../../hooks/useAccounts";

type Sheet = "filter" | "sort" | null;

const TransactionListScreen = () => {
    const navigation = useNavigation<any>();

    const {
        year,
        month,
        prevMonth,
        nextMonth,
    } = useMonthStore();

    const [sheet, setSheet] =
        useState<Sheet>(null);

    const [sortBy, setSortBy] =
        useState<TransactionSortBy>("date");

    const [pendingSortBy, setPendingSortBy] =
        useState<TransactionSortBy>("date");

    const [filters, setFilters] =
        useState<TransactionFilters>({});

    const [pendingFilters, setPendingFilters] =
        useState<TransactionFilters>({});

    const [refreshing, setRefreshing] =
        useState(false);

    const {transactions, isLoading, refresh, deleteTransaction,} = useTransactions({year, month, sortBy, filters,});
    const {data: accounts = []} = useAccounts();
    const grouped = useGroupedTransactions(transactions, sortBy,);

    const hasFilter = Boolean(filters.type || filters.accountId);

    const handleRefresh = async () => {
        setRefreshing(true);

        try {
            await refresh();
        } finally {
            setRefreshing(false);
        }
    };

    const handleTransactionPress = (
        transaction: Transaction,
    ) => {
        navigation.navigate(
            "TransactionDetail",
            {
                transactionId: transaction.id,
            },
        );
    };

    const openFilter = () => {
        setPendingFilters(filters);
        setSheet("filter");
    };

    const openSort = () => {
        setPendingSortBy(sortBy);
        setSheet("sort");
    };

    const applyFilters = () => {
        setFilters(pendingFilters);
        setSheet(null);
    };

    const resetFilters = () => {
        setPendingFilters({});
    };

    const selectSort = (
        value: TransactionSortBy,
    ) => {
        setPendingSortBy(value);
    };

    const applySort = () => {
        setSortBy(pendingSortBy);
        setSheet(null);
    };

    const accountFilter = {
        title: "ACCOUNT",
        options: [
            {
                label: "All accounts",
                selected: !pendingFilters.accountId,
                onPress: () =>
                    setPendingFilters(current => ({
                        ...current,
                        accountId: undefined,
                    })),
            },

            ...accounts.map(account => ({
                label: account.name,
                selected:
                    pendingFilters.accountId === account.id,
                onPress: () =>
                    setPendingFilters(current => ({
                        ...current,
                        accountId:
                            current.accountId === account.id
                                ? undefined
                                : account.id,
                    })),
            })),
        ],
    };

    const transactionTypeFilter = {
        title: "TRANSACTION TYPE",
        options: [
            {
                label: "All",
                selected: !pendingFilters.type,
                onPress: () =>
                    setPendingFilters(
                        current => ({
                            ...current,
                            type: undefined,
                        }),
                    ),
            },

            ...TRANSACTION_TYPES_LABELS.map(
                option => ({
                    label: option.label,

                    selected:
                        pendingFilters.type ===
                        option.value,

                    onPress: () =>
                        setPendingFilters(
                            current => ({
                                ...current,
                                type:
                                    current.type ===
                                    option.value
                                        ? undefined
                                        : option.value,
                            }),
                        ),
                }),
            ),
        ],
    };

    const controls = [{
        label: "Filter",
        onPress: openFilter,
        active: hasFilter,
    }, {
        label: "Sort",
        onPress: openSort,
    }];

    return (
        <AppScreen>
            <ScreenHeader title="Transactions"/>

            <MonthSelector
                year={year}
                month={month}
                onPrevious={prevMonth}
                onNext={nextMonth}
            />

            <TransactionList
                data={grouped}
                isLoading={isLoading}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onDelete={deleteTransaction}
                onPress={handleTransactionPress}
                controls={controls}
            />
            <TransactionFilterSection
                visible={sheet === "filter"}
                filters={[
                    transactionTypeFilter,
                    accountFilter,
                ]}
                onClose={() => setSheet(null)}
                onReset={resetFilters}
                onApply={applyFilters}
            />

            <BottomSheet
                visible={sheet === "sort"}
                title="Sort By"
                onClose={() =>
                    setSheet(null)
                }
            >
                <TransactionSortSection onApply={applySort}>
                    <SortOption
                        title="Transaction date"
                        selected={pendingSortBy === "date"}
                        onPress={() => selectSort("date")}
                    />

                    <SortOption
                        title="Date added"
                        selected={pendingSortBy === "createdAt"}
                        onPress={() => selectSort("createdAt")}
                    />

                    <SortOption
                        title="Amount"
                        selected={pendingSortBy === "amount"}
                        onPress={() => selectSort("amount")}
                    />
                </TransactionSortSection>
            </BottomSheet>
        </AppScreen>
    );
};

export default TransactionListScreen;
