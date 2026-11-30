import React from "react";
import {Pressable, StyleSheet, View} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import SectionCard from "../common/SectionCard";
import {Body, Caption} from "../typography";

import {colors, radius, spacing} from "../../design";
import {formatCurrency} from "../../utils/currency";

import {BudgetStatusItem, BudgetStatusLevel,} from "../../types/budget";

/**
 * Mirrors the backend's thresholds: APPROACHING at 80% of
 * the limit, EXCEEDED at 100%.
 */
const STATUS_META: Record<
    BudgetStatusLevel,
    { color: string; label: string }
> = {
    OK: {
        color: colors.success,
        label: "On track",
    },
    APPROACHING: {
        color: colors.warning,
        label: "Approaching limit",
    },
    EXCEEDED: {
        color: colors.danger,
        label: "Over budget",
    },
};

interface Props {
    item: BudgetStatusItem;
    onEdit: (item: BudgetStatusItem) => void;
    onDelete: (item: BudgetStatusItem) => void;
}

export const BudgetCard = ({
                               item,
                               onEdit,
                               onDelete,
                           }: Props) => {
    const meta = STATUS_META[item.status] ?? STATUS_META.OK;

    const overspent = item.remaining < 0;

    return (
        <SectionCard>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Body
                        weight="semibold"
                        numberOfLines={1}
                    >
                        {item.categoryName}
                    </Body>

                    <Caption
                        color={meta.color}
                        weight="medium"
                        style={styles.status}
                    >
                        {meta.label} · {item.percentUsed}%
                    </Caption>
                </View>

                <Pressable
                    onPress={() => onDelete(item)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove budget for ${item.categoryName}`}
                    style={({pressed}) => [
                        styles.deleteButton,
                        pressed && styles.pressed,
                    ]}
                >
                    <Ionicons
                        name="trash-outline"
                        size={18}
                        color={colors.textMuted}
                    />
                </Pressable>
            </View>

            <View style={styles.track}>
                <View
                    style={[
                        styles.fill,
                        {
                            width: `${Math.min(item.percentUsed, 100)}%`,
                            backgroundColor: meta.color,
                        },
                    ]}
                />
            </View>

            <View style={styles.footer}>
                <Caption color="textSecondary">
                    {formatCurrency(item.spent)} of{" "}
                    {formatCurrency(item.limit)}
                </Caption>

                <Caption
                    color={
                        overspent
                            ? colors.danger
                            : "textSecondary"
                    }
                    weight="medium"
                >
                    {overspent
                        ? `${formatCurrency(Math.abs(item.remaining))} over`
                        : `${formatCurrency(item.remaining)} left`}
                </Caption>
            </View>

            <Pressable
                onPress={() => onEdit(item)}
                accessibilityRole="button"
                style={({pressed}) => [
                    styles.editRow,
                    pressed && styles.pressed,
                ]}
            >
                <Caption
                    color="primary"
                    weight="medium"
                >
                    Edit limit
                </Caption>
            </Pressable>
        </SectionCard>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginTop: spacing.xs,
    },

    headerText: {
        flex: 1,
    },

    status: {
        marginTop: 2,
    },

    deleteButton: {
        width: 32,
        height: 32,
        borderRadius: radius.sm,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: spacing.sm,
    },

    track: {
        height: 8,
        borderRadius: radius.xs,
        backgroundColor: colors.overlayMedium,
        overflow: "hidden",
        marginTop: spacing.md,
    },

    fill: {
        height: "100%",
        borderRadius: radius.xs,
    },

    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: spacing.sm,
    },

    editRow: {
        marginTop: spacing.md,
        paddingTop: spacing.sm,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
        alignItems: "flex-end",
    },

    pressed: {
        opacity: 0.6,
    },
});
