import React, {useState} from "react";
import {ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View,} from "react-native";

import {AppScreen} from "../../ui";
import {Spacer} from "../../components";
import {Button} from "../../components/Button";
import {Body, Caption, Heading, Title,} from "../../components/typography";
import SectionCard from "../../components/common/SectionCard";
import MonthSelector from "../../components/common/ui/MonthSelector";

import {BudgetCard, BudgetFormSheet,} from "../../components/budgets";
import {BudgetFormTarget} from "../../components/budgets/BudgetFormSheet";

import {useBudgetStatus, useDeleteBudget, useUpsertBudget,} from "../../hooks/useBudgets";
import {useMonthStore} from "../../stores/useMonthStore";
import {useToastStore} from "../../stores/useToastStore";

import {colors, spacing} from "../../design";
import {formatCurrency} from "../../utils/currency";
import {BudgetStatusItem} from "../../types/budget";

export const BudgetsScreen = () => {
    const {year, month, prevMonth, nextMonth} =
        useMonthStore();

    const {show} = useToastStore();

    const status = useBudgetStatus(year, month);
    const upsert = useUpsertBudget();
    const remove = useDeleteBudget();

    const [sheetOpen, setSheetOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const [target, setTarget] =
        useState<BudgetFormTarget | null>(null);

    const budgets = status.data?.budgets ?? [];

    const totals = budgets.reduce(
        (acc, item) => ({
            limit: acc.limit + item.limit,
            spent: acc.spent + item.spent,
        }),
        {limit: 0, spent: 0},
    );

    /**
     * Pull-to-refresh only, so a background refetch does
     * not pop the spinner open and jolt the scroll view.
     */
    const onRefresh = async () => {
        setRefreshing(true);

        try {
            await status.refetch();
        } finally {
            setRefreshing(false);
        }
    };

    const openCreate = () => {
        setTarget(null);
        setSheetOpen(true);
    };

    const openEdit = (item: BudgetStatusItem) => {
        setTarget({
            categoryId: item.categoryId,
            categoryName: item.categoryName,
            amount: item.limit,
        });

        setSheetOpen(true);
    };

    const handleSubmit = (
        categoryId: string,
        amount: number,
    ) => {
        upsert.mutate(
            {categoryId, amount},
            {
                onSuccess: () => {
                    setSheetOpen(false);
                    setTarget(null);
                    show("Budget saved");
                },
                onError: error => {
                    Alert.alert(
                        "Could not save budget",
                        resolveError(
                            error,
                            "Please try again.",
                        ),
                    );
                },
            },
        );
    };

    const handleDelete = (item: BudgetStatusItem) => {
        Alert.alert(
            "Remove budget?",
            `This removes the monthly limit for ${item.categoryName}. Your transactions are not affected.`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Remove",
                    style: "destructive",
                    onPress: () =>
                        remove.mutate(item.categoryId, {
                            onSuccess: () =>
                                show("Budget removed"),
                            onError: error => {
                                Alert.alert(
                                    "Could not remove budget",
                                    resolveError(
                                        error,
                                        "Please try again.",
                                    ),
                                );
                            },
                        }),
                },
            ],
        );
    };

    const body = status.isLoading && !status.data ? (
        <View style={styles.center}>
            <ActivityIndicator color={colors.primary}/>

            <Spacer size="sm"/>

            <Body color="textSecondary">
                Loading budgets...
            </Body>
        </View>
    ) : status.isError && !status.data ? (
        <View style={styles.center}>
            <Heading align="center">
                Something went wrong
            </Heading>

            <Spacer size="sm"/>

            <Body color="textSecondary" align="center">
                Unable to load your budgets.
            </Body>

            <Spacer size="lg"/>

            <Button
                title="Retry"
                variant="secondary"
                onPress={() => status.refetch()}
            />
        </View>
    ) : budgets.length === 0 ? (
        <SectionCard>
            <View style={styles.empty}>
                <Heading align="center">
                    No budgets yet
                </Heading>

                <Body
                    color="textSecondary"
                    align="center"
                    style={styles.emptyText}
                >
                    Set a monthly limit on an expense
                    category to track how much of it you
                    have used.
                </Body>

                <Button
                    title="Create Budget"
                    onPress={openCreate}
                    fullWidth
                />
            </View>
        </SectionCard>
    ) : (
        <>
            <SectionCard title="This Month">
                <View style={styles.summary}>
                    <Title weight="bold">
                        {formatCurrency(totals.spent)}
                    </Title>

                    <Caption color="textSecondary">
                        spent of {formatCurrency(totals.limit)} budgeted
                    </Caption>
                </View>
            </SectionCard>

            <Spacer size="md"/>

            {budgets.map(item => (
                <View key={item.categoryId}>
                    <BudgetCard
                        item={item}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                    />

                    <Spacer size="md"/>
                </View>
            ))}

            <Button
                title="Add Budget"
                variant="secondary"
                onPress={openCreate}
                fullWidth
            />
        </>
    );

    return (
        <AppScreen keyboard={false} safeArea={false}>
            <View style={styles.container}>
                <View style={styles.monthSelector}>
                    <MonthSelector
                        year={year}
                        month={month}
                        onPrevious={prevMonth}
                        onNext={nextMonth}
                    />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {body}

                    <Spacer size="lg"/>
                </ScrollView>
            </View>

            <BudgetFormSheet
                visible={sheetOpen}
                target={target}
                budgetedCategoryIds={budgets.map(
                    item => item.categoryId,
                )}
                saving={upsert.isPending}
                onSubmit={handleSubmit}
                onClose={() => {
                    setSheetOpen(false);
                    setTarget(null);
                }}
            />
        </AppScreen>
    );
};

/**
 * The API surfaces validation problems (non-expense
 * category, missing category) as a message in the error
 * body, which is more useful than a generic retry line.
 */
const resolveError = (
    error: unknown,
    fallback: string,
): string => {
    const apiMessage = (error as any)?.response?.data
        ?.error?.message;

    if (typeof apiMessage === "string" && apiMessage) {
        return apiMessage;
    }

    return error instanceof Error && error.message
        ? error.message
        : fallback;
};

export default BudgetsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minHeight: 0,
    },

    monthSelector: {
        width: "100%",
        marginBottom: spacing.sm,
    },

    scrollView: {
        flex: 1,
    },

    scrollContent: {
        flexGrow: 1,
        paddingBottom: spacing.lg,
    },

    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
    },

    empty: {
        alignItems: "center",
        paddingVertical: spacing.sm,
    },

    emptyText: {
        marginTop: spacing.xs,
        marginBottom: spacing.lg,
        lineHeight: 21,
    },

    summary: {
        alignItems: "center",
        paddingVertical: spacing.sm,
    },
});
