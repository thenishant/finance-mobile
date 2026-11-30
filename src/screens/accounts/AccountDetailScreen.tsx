import React from "react";
import {ActivityIndicator, StyleSheet, View,} from "react-native";
import {RouteProp, useRoute,} from "@react-navigation/native";

import {AppScreen} from "../../ui";
import AppIcon from "../../components/common/AppIcon";
import {AmountText, Body, Caption, Heading, Label,} from "../../components/typography";
import {Spacer} from "../../components";
import {useAccount} from "../../hooks/useAccount";
import {useAccountTransactions} from "../../hooks/useAccountTransactions";
import {ACCOUNT_TYPE_OPTIONS} from "../../types/financialAccount";
import {financeIcons, FinanceIconType} from "../../design/icons";
import {colors, radius, spacing} from "../../design";
import {formatCurrency} from "../../utils/currency";

const transactionIcon = (type: string): FinanceIconType => {
    switch (type) {
        case "INCOME":
            return "income";
        case "INVESTMENT":
            return "investment";
        case "TRANSFER":
            return "transfer";
        default:
            return "expense";
    }
};

type RouteParams = {
    AccountDetail: {
        accountId: string;
    };
};

const DetailRow = ({
                       label,
                       value,
                       isLast = false,
                   }: {
    label: string;
    value: string;
    isLast?: boolean;
}) => (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
        <Body color="textSecondary">{label}</Body>
        <Body weight="semibold">{value}</Body>
    </View>
);

export const AccountDetailScreen = () => {
    const route =
        useRoute<
            RouteProp<
                RouteParams,
                "AccountDetail"
            >
        >();

    const {accountId} = route.params;

    const {
        data: account,
        isLoading,
    } = useAccount(accountId);

    const {
        data: transactions = [],
    } = useAccountTransactions(accountId);

    if (isLoading || !account) {
        return (
            <AppScreen keyboard={false}>
                <View style={styles.center}>
                    <ActivityIndicator color={colors.primary}/>
                </View>
            </AppScreen>
        );
    }

    const accountTypeLabel =
        ACCOUNT_TYPE_OPTIONS.find(
            option => option.value === account.type
        )?.label ?? account.type;

    const iconType = account.type === "BANK_ACCOUNT" ? "bank" : "creditCard";

    const balanceMeta = account.creditLimit
        ? `Credit limit ${formatCurrency(Number(account.creditLimit))}`
        : "Available balance";

    const rows = [
        {label: "Type", value: accountTypeLabel},
        account.institutionName
            ? {label: "Institution", value: account.institutionName}
            : null,
        account.last4
            ? {label: "Last 4", value: `••${account.last4}`}
            : null,
        account.creditLimit
            ? {label: "Credit limit", value: formatCurrency(Number(account.creditLimit))}
            : null,
    ].filter((row): row is {label: string; value: string} => row !== null);

    return (
        <AppScreen scroll keyboard={false} safeArea={false}>
            <View style={styles.hero}>
                <View style={styles.heroHeader}>
                    <View style={styles.iconTile}>
                        <AppIcon type={iconType}/>
                    </View>

                    <View style={styles.heroTitle}>
                        <Heading>{account.nickname ?? account.name}</Heading>
                        <Caption color="textSecondary">{accountTypeLabel}</Caption>
                    </View>
                </View>

                <Spacer size="lg"/>

                <AmountText value={Number(account.balance)} style={styles.balance}/>

                <Caption color="textSecondary">{balanceMeta}</Caption>
            </View>

            <Spacer size="lg"/>

            <View style={styles.card}>
                {rows.map((row, index) => (
                    <DetailRow
                        key={row.label}
                        label={row.label}
                        value={row.value}
                        isLast={index === rows.length - 1}
                    />
                ))}
            </View>

            <Spacer size="lg"/>

            <Label color="textMuted" style={styles.sectionLabel}>
                LATEST ACTIVITY
            </Label>

            <View style={styles.card}>
                {transactions.length === 0 ? (
                    <View style={styles.empty}>
                        <Body color="textSecondary">No transactions yet</Body>
                    </View>
                ) : (
                    transactions.map((item, index) => {
                        const iconType = transactionIcon(item.type);
                        const icon = financeIcons[iconType];
                        const title = item.note?.trim() || item.category?.name || "Unknown";
                        const metadata = [item.category?.parent?.name, item.category?.name].filter(Boolean);

                        return (
                            <View
                                key={item.id}
                                style={[
                                    styles.row,
                                    index !== transactions.length - 1 && styles.rowDivider,
                                ]}
                            >
                                <AppIcon type={iconType}/>

                                <View style={styles.transactionText}>
                                    <Body numberOfLines={1}>
                                        {title}
                                    </Body>
                                    {metadata.length > 0 && (
                                        <Caption color="textSecondary" numberOfLines={1}>
                                            {metadata.join(" • ")}
                                        </Caption>
                                    )}
                                </View>

                                <AmountText
                                    value={Number(item.amount)}
                                    color={icon.color}
                                    style={styles.transactionAmount}
                                />
                            </View>
                        );
                    })
                )}
            </View>
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    hero: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.divider,
        padding: spacing.lg,
    },
    heroHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
    },
    heroTitle: {
        flex: 1,
        gap: spacing.xxs,
    },
    iconTile: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.overlayMedium,
        alignItems: "center",
        justifyContent: "center",
    },
    balance: {
        fontSize: 34,
        lineHeight: 40,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.divider,
        paddingHorizontal: spacing.lg,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.md,
        paddingVertical: spacing.md,
    },
    rowDivider: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },
    transactionText: {
        flex: 1,
        gap: spacing.xxs,
    },
    sectionLabel: {
        paddingHorizontal: spacing.xs,
        marginBottom: spacing.sm,
    },
    transactionAmount: {
        fontSize: 15,
        lineHeight: 20,
    },
    empty: {
        alignItems: "center",
        paddingVertical: spacing.lg,
    },
});
