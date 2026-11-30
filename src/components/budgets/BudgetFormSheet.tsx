import React from "react";
import {ActivityIndicator, Pressable, ScrollView, StyleSheet, View,} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import BottomSheet from "../common/BottomSheet";
import {Input} from "../common/ui";
import {Button} from "../Button";
import {Body, Caption} from "../typography";

import {colors, radius, spacing} from "../../design";
import {formatCurrency} from "../../utils/currency";

import {useLeafCategories} from "../../hooks/useCategories";
import {LeafCategory} from "../../types/category";

export interface BudgetFormTarget {
    categoryId: string;
    categoryName: string;
    amount: number;
}

interface Props {
    visible: boolean;

    /**
     * Set when editing an existing budget. The category is
     * then fixed, since the backend keys budgets by
     * category.
     */
    target?: BudgetFormTarget | null;

    /**
     * Categories that already have a budget, hidden from
     * the picker so a create never silently overwrites one.
     */
    budgetedCategoryIds: string[];

    saving: boolean;
    onSubmit: (categoryId: string, amount: number) => void;
    onClose: () => void;
}

export const BudgetFormSheet = ({
                                    visible,
                                    target,
                                    budgetedCategoryIds,
                                    saving,
                                    onSubmit,
                                    onClose,
                                }: Props) => {
    const isEditing = !!target;

    const categories = useLeafCategories();

    const [categoryId, setCategoryId] =
        React.useState<string | null>(null);

    const [amount, setAmount] =
        React.useState("");

    React.useEffect(() => {
        if (!visible) {
            return;
        }

        setCategoryId(target?.categoryId ?? null);
        setAmount(
            target?.amount
                ? String(target.amount)
                : "",
        );
    }, [visible, target]);

    /**
     * The backend rejects a budget on anything but an
     * expense category, so those are the only ones offered.
     */
    const options = React.useMemo(
        () =>
            (categories.data ?? []).filter(
                (category: LeafCategory) =>
                    category.type === "EXPENSE" &&
                    !budgetedCategoryIds.includes(category.id),
            ),
        [categories.data, budgetedCategoryIds],
    );

    const parsedAmount = Number(amount);

    const canSubmit =
        !!categoryId &&
        Number.isFinite(parsedAmount) &&
        parsedAmount > 0 &&
        !saving;

    const handleSubmit = () => {
        if (!canSubmit || !categoryId) {
            return;
        }

        onSubmit(categoryId, parsedAmount);
    };

    return (
        <BottomSheet
            visible={visible}
            title={isEditing ? "Edit Budget" : "New Budget"}
            subtitle={
                isEditing
                    ? target?.categoryName
                    : "Set a monthly limit for an expense category"
            }
            onClose={onClose}
        >
            {!isEditing && (
                <View style={styles.section}>
                    <Caption
                        color="textSecondary"
                        style={styles.label}
                    >
                        Category
                    </Caption>

                    {categories.isLoading ? (
                        <View style={styles.center}>
                            <ActivityIndicator
                                color={colors.primary}
                            />
                        </View>
                    ) : options.length === 0 ? (
                        <Caption color="textSecondary">
                            Every expense category already has
                            a budget.
                        </Caption>
                    ) : (
                        <ScrollView
                            style={styles.picker}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {options.map(category => {
                                const selected =
                                    categoryId === category.id;

                                return (
                                    <Pressable
                                        key={category.id}
                                        onPress={() =>
                                            setCategoryId(category.id)
                                        }
                                        accessibilityRole="button"
                                        style={({pressed}) => [
                                            styles.option,
                                            selected && styles.optionSelected,
                                            pressed && styles.pressed,
                                        ]}
                                    >
                                        <View style={styles.optionText}>
                                            <Body weight="medium">
                                                {category.name}
                                            </Body>

                                            {category.parent && (
                                                <Caption color="textSecondary">
                                                    {category.parent.name}
                                                </Caption>
                                            )}
                                        </View>

                                        {selected && (
                                            <Ionicons
                                                name="checkmark-circle"
                                                size={20}
                                                color={colors.primary}
                                            />
                                        )}
                                    </Pressable>
                                );
                            })}
                        </ScrollView>
                    )}
                </View>
            )}

            <View style={styles.section}>
                <Caption
                    color="textSecondary"
                    style={styles.label}
                >
                    Monthly limit
                </Caption>

                <Input
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0"
                    keyboardType="numeric"
                />

                {parsedAmount > 0 && (
                    <Caption
                        color="textSecondary"
                        style={styles.preview}
                    >
                        {formatCurrency(parsedAmount)} per month
                    </Caption>
                )}
            </View>

            <Button
                title={isEditing ? "Save Changes" : "Create Budget"}
                onPress={handleSubmit}
                loading={saving}
                disabled={!canSubmit}
                fullWidth
                style={styles.submit}
            />
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    section: {
        marginTop: spacing.lg,
    },

    label: {
        marginBottom: spacing.sm,
    },

    center: {
        paddingVertical: spacing.lg,
        alignItems: "center",
    },

    picker: {
        maxHeight: 220,
    },

    option: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: spacing.sm,
    },

    optionSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.overlayMedium,
    },

    optionText: {
        flex: 1,
    },

    preview: {
        marginTop: spacing.sm,
    },

    submit: {
        marginTop: spacing.xl,
    },

    pressed: {
        opacity: 0.65,
    },
});
