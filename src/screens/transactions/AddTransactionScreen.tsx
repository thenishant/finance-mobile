import React, {useEffect, useState} from "react";
import {ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View,} from "react-native";

import {RouteProp, useNavigation, useRoute,} from "@react-navigation/native";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";

import {useMutation, useQuery, useQueryClient,} from "@tanstack/react-query";

import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {LinearGradient} from "expo-linear-gradient";
import {Calendar} from "react-native-calendars";
import Ionicons from "@expo/vector-icons/Ionicons";

import {AppScreen} from "../../ui";
import {Spacer} from "../../components";
import {Body, Caption} from "../../components/typography";
import {Button} from "../../components/Button";
import BottomSheet from "../../components/common/BottomSheet";
import ListRow from "../../components/common/ListRow";
import AppIcon from "../../components/common/AppIcon";
import SectionCard from "../../components/common/SectionCard";

import {AppStackParamList} from "../../navigation/AppStack";
import {useCreateTransaction} from "../../hooks/useCreateTransaction";
import {transactionService, UpdateTransactionRequest,} from "../../services/transaction.service";

import {Transaction, TRANSACTION_TYPES_LABELS, TransactionType,} from "../../types/transaction";

import {LeafCategory} from "../../types/category";
import {FinancialAccount} from "../../types/api.types";

import {colors, radius, shadows, spacing} from "../../design";
import {FinanceIconType} from "../../design/icons";

type Nav = NativeStackNavigationProp<AppStackParamList>;
type Route = RouteProp<AppStackParamList, "AddTransaction">;

const formatIndianNumber = (value: string) => {
    if (!value) return "";

    const [whole, decimal] = value.split(".");
    const formatted = Number(whole || 0).toLocaleString("en-IN");

    return decimal !== undefined
        ? `${formatted}.${decimal}`
        : value.endsWith(".")
            ? `${formatted}.`
            : formatted;
};

const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);

interface SelectionRowProps {
    icon: FinanceIconType;
    title: string;
    subtitle: string;
    value: string;
    onPress: () => void;
}

const SelectionRow = ({
                          icon,
                          title,
                          subtitle,
                          value,
                          onPress,
                      }: SelectionRowProps) => (
    <View style={styles.divider}>
        <ListRow
            onPress={onPress}
            left={<AppIcon type={icon}/>}
            title={<Body>{title}</Body>}
            subtitle={
                <Caption color="textSecondary">
                    {subtitle}
                </Caption>
            }
            trailing={
                <View style={styles.rowAction}>
                    <Body
                        weight="medium"
                        color={
                            value === "Select"
                                ? colors.textMuted
                                : colors.text
                        }
                        numberOfLines={1}
                    >
                        {value}
                    </Body>

                    <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={colors.textMuted}
                    />
                </View>
            }
        />
    </View>
);

const AddTransactionScreen = () => {
    const navigation = useNavigation<Nav>();
    const route = useRoute<Route>();
    const queryClient = useQueryClient();
    const insets = useSafeAreaInsets();

    const isEdit = route.params?.mode === "edit";
    const transactionId = route.params?.transactionId;

    const [transactionType, setTransactionType] =
        useState<TransactionType>("EXPENSE");
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [date, setDate] = useState(new Date());

    const [sourceAccount, setSourceAccount] =
        useState<FinancialAccount | null>(null);

    const [destinationAccount, setDestinationAccount] =
        useState<FinancialAccount | null>(null);

    const [selectedCategory, setSelectedCategory] =
        useState<LeafCategory | null>(null);

    const [calendarVisible, setCalendarVisible] = useState(false);

    const createMutation = useCreateTransaction();

    const updateMutation = useMutation<
        Transaction,
        Error,
        UpdateTransactionRequest
    >({
        mutationFn: payload =>
            transactionService.update(transactionId!, payload),
        onSuccess: finishSave,
    });

    const {data: transaction, isLoading} =
        useQuery<Transaction>({
            queryKey: ["transaction", transactionId],
            queryFn: () =>
                transactionService.getById(transactionId!),
            enabled: isEdit && Boolean(transactionId),
        });

    useEffect(() => {
        navigation.setOptions({
            title: isEdit ? "Edit Transaction" : "New Transaction",
        });
    }, [navigation, isEdit]);

    useEffect(() => {
        if (!transaction) return;

        setTransactionType(transaction.type);
        setAmount(String(transaction.amount));
        setNote(transaction.note ?? "");
        setDate(new Date(transaction.date));
        setSelectedCategory(transaction.category ?? null);
        setSourceAccount(transaction.sourceAccount ?? null);
        setDestinationAccount(
            transaction.destinationAccount ?? null,
        );
    }, [transaction]);

    const isSaving =
        createMutation.isPending || updateMutation.isPending;

    const isIncome = transactionType === "INCOME";
    const isTransfer = transactionType === "TRANSFER";

    const error =
        createMutation.error?.message ??
        updateMutation.error?.message;

    const displayDate = formatDate(date);

    function finishSave() {
        queryClient.invalidateQueries({
            queryKey: ["transactions"],
        });

        navigation.goBack();
    }

    const handleAmountChange = (text: string) => {
        let value = text.replace(/[^\d.]/g, "");
        const parts = value.split(".");

        if (parts.length > 2) {
            value = `${parts[0]}.${parts.slice(1).join("")}`;
        }

        if (value.includes(".")) {
            const [whole, decimal] = value.split(".");
            value = `${whole}.${decimal.slice(0, 2)}`;
        }

        setAmount(value);
    };

    const saveTransaction = (
        transactionAmount: number,
        updateMerchantMapping = false,
    ) => {
        const payload: UpdateTransactionRequest = {
            type: transactionType,
            amount: transactionAmount,
            date: date.toISOString(),
            note: note.trim() || undefined,
            categoryId: isTransfer
                ? undefined
                : selectedCategory?.id,
            sourceAccountId: isIncome
                ? undefined
                : sourceAccount?.id,
            destinationAccountId: isIncome
                ? sourceAccount?.id
                : isTransfer
                    ? destinationAccount?.id
                    : undefined,
            updateMerchantMapping,
        };

        if (isEdit) {
            updateMutation.mutate(payload);
            return;
        }

        createMutation.mutate(payload, {
            onSuccess: finishSave,
            onError: error =>
                Alert.alert(
                    "Could not save transaction",
                    error.message,
                ),
        });
    };

    const handleSubmit = () => {
        const transactionAmount = Number(amount);

        if (transactionAmount <= 0) {
            Alert.alert("Enter valid amount");
            return;
        }

        if (isTransfer) {
            if (!sourceAccount || !destinationAccount) {
                Alert.alert(
                    "Select source and destination accounts",
                );
                return;
            }

            if (sourceAccount.id === destinationAccount.id) {
                Alert.alert(
                    "Cannot transfer to same account",
                );
                return;
            }
        } else {
            if (!sourceAccount) {
                Alert.alert("Select account");
                return;
            }

            if (!selectedCategory) {
                Alert.alert("Select category");
                return;
            }
        }

        const shouldAskToLearn =
            isEdit &&
            transaction?.category?.id !== selectedCategory?.id &&
            Boolean(transaction?.merchant) &&
            !isTransfer;

        if (!shouldAskToLearn) {
            saveTransaction(transactionAmount);
            return;
        }

        Alert.alert(
            "Remember this merchant?",
            `Future transactions from "${transaction?.merchant?.name}" will automatically be categorized as "${selectedCategory!.name}".`,
            [
                {
                    text: "Not now",
                    style: "cancel",
                    onPress: () =>
                        saveTransaction(transactionAmount),
                },
                {
                    text: "Remember",
                    onPress: () =>
                        saveTransaction(
                            transactionAmount,
                            true,
                        ),
                },
            ],
        );
    };

    const accountBalance = (account?: FinancialAccount | null) =>
        account?.balance != null
            ? `Balance: ₹${Number(account.balance).toLocaleString("en-IN")}`
            : "Select account";

    if (isEdit && isLoading) {
        return (
            <AppScreen
                safeArea={false}
                padded={false}
            >
                <View style={styles.center}>
                    <ActivityIndicator
                        size="small"
                        color={colors.textMuted}
                    />
                    <Spacer size="sm"/>
                    <Body color="textSecondary">
                        Loading transaction...
                    </Body>
                </View>
            </AppScreen>
        );
    }

    return (
        <AppScreen
            safeArea={false}
            padded={false}
            keyboard={false}
        >
            <View style={styles.container}>
                <KeyboardAwareScrollView
                    enableOnAndroid
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Amount */}

                    <LinearGradient
                        colors={[
                            colors.heroStart,
                            colors.heroEnd,
                        ]}
                        start={{x: 0, y: 0}}
                        end={{x: 1, y: 1}}
                        style={styles.hero}
                    >
                        <Caption
                            color="textLight"
                            weight="medium"
                        >
                            {isEdit
                                ? "TRANSACTION AMOUNT"
                                : "ENTER AMOUNT"}
                        </Caption>

                        <View style={styles.amountRow}>
                            <Text style={styles.currency}>
                                ₹
                            </Text>

                            <TextInput
                                value={formatIndianNumber(amount)}
                                onChangeText={handleAmountChange}
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor="rgba(255,255,255,.35)"
                                selectionColor={colors.white}
                                style={styles.amount}
                                autoFocus={!isEdit}
                            />
                        </View>
                    </LinearGradient>

                    <Spacer size="md"/>

                    {/* Transaction type */}

                    <SectionCard title="Transaction Type">
                        <View style={styles.typeRow}>
                            {TRANSACTION_TYPES_LABELS.map(
                                ({value, label}) => {
                                    const active =
                                        transactionType === value;

                                    return (
                                        <Pressable
                                            key={value}
                                            onPress={() =>
                                                setTransactionType(
                                                    value,
                                                )
                                            }
                                            style={[
                                                styles.typeTile,
                                                active &&
                                                styles.typeTileActive,
                                            ]}
                                        >
                                            <AppIcon
                                                type={
                                                    value.toLowerCase() as FinanceIconType
                                                }
                                                size={
                                                    active
                                                        ? 28
                                                        : 24
                                                }
                                            />

                                            <Spacer size="xs"/>

                                            <Caption
                                                color={
                                                    active
                                                        ? "primary"
                                                        : "textSecondary"
                                                }
                                                weight={
                                                    active
                                                        ? "medium"
                                                        : "regular"
                                                }
                                            >
                                                {label}
                                            </Caption>
                                        </Pressable>
                                    );
                                },
                            )}
                        </View>
                    </SectionCard>

                    <Spacer size="md"/>

                    {/* Details */}

                    <SectionCard title="Details">
                        {!isTransfer && (
                            <SelectionRow
                                icon={
                                    isIncome
                                        ? "income"
                                        : "expense"
                                }
                                title="Category"
                                subtitle={
                                    selectedCategory
                                        ? "Tap to change"
                                        : "Select a category"
                                }
                                value={
                                    selectedCategory?.name ??
                                    "Select"
                                }
                                onPress={() =>
                                    navigation.navigate(
                                        "SelectCategory",
                                        {
                                            type: transactionType,
                                            onSelect:
                                            setSelectedCategory,
                                        },
                                    )
                                }
                            />
                        )}

                        {isTransfer ? (
                            <>
                                <SelectionRow
                                    icon="bank"
                                    title="From Account"
                                    subtitle={accountBalance(
                                        sourceAccount,
                                    )}
                                    value={
                                        sourceAccount?.name ??
                                        "Select"
                                    }
                                    onPress={() =>
                                        navigation.navigate(
                                            "SelectAccount",
                                            {
                                                mode: "source",
                                                onSelect:
                                                setSourceAccount,
                                            },
                                        )
                                    }
                                />

                                <SelectionRow
                                    icon="transfer"
                                    title="To Account"
                                    subtitle={accountBalance(
                                        destinationAccount,
                                    )}
                                    value={
                                        destinationAccount?.name ??
                                        "Select"
                                    }
                                    onPress={() =>
                                        navigation.navigate(
                                            "SelectAccount",
                                            {
                                                mode: "destination",
                                                onSelect:
                                                setDestinationAccount,
                                            },
                                        )
                                    }
                                />
                            </>
                        ) : (
                            <SelectionRow
                                icon="bank"
                                title={
                                    isIncome
                                        ? "Destination Account"
                                        : "Account"
                                }
                                subtitle={accountBalance(
                                    sourceAccount,
                                )}
                                value={
                                    sourceAccount?.name ??
                                    "Select"
                                }
                                onPress={() =>
                                    navigation.navigate(
                                        "SelectAccount",
                                        {
                                            mode: "source",
                                            onSelect:
                                            setSourceAccount,
                                        },
                                    )
                                }
                            />
                        )}

                        <ListRow
                            onPress={() =>
                                setCalendarVisible(true)
                            }
                            left={<AppIcon type="time"/>}
                            title={<Body>Date</Body>}
                            subtitle={
                                <Caption color="textSecondary">
                                    Transaction timestamp
                                </Caption>
                            }
                            trailing={
                                <View style={styles.rowAction}>
                                    <Body
                                        numberOfLines={1}
                                        weight="medium"
                                    >
                                        {displayDate}
                                    </Body>

                                    <Ionicons
                                        name="chevron-forward"
                                        size={16}
                                        color={colors.textMuted}
                                    />
                                </View>
                            }
                        />
                    </SectionCard>

                    <Spacer size="md"/>

                    {/* Note */}

                    <SectionCard title="Note">
                        <View style={styles.note}>
                            <Ionicons
                                name="document-text-outline"
                                size={20}
                                color={colors.textMuted}
                            />

                            <TextInput
                                placeholder="Add a note or remark..."
                                placeholderTextColor={
                                    colors.textMuted
                                }
                                value={note}
                                onChangeText={setNote}
                                style={styles.noteInput}
                            />
                        </View>
                    </SectionCard>

                    {error && (
                        <View style={styles.error}>
                            <Ionicons
                                name="alert-circle-outline"
                                size={16}
                                color={colors.danger}
                            />

                            <Body
                                color="danger"
                                style={styles.errorText}
                            >
                                {error}
                            </Body>
                        </View>
                    )}
                </KeyboardAwareScrollView>

                <View
                    style={[
                        styles.footer,
                        {
                            paddingBottom: Math.max(
                                insets.bottom,
                                spacing.md,
                            ),
                        },
                    ]}
                >
                    <Button
                        title={
                            isEdit
                                ? "Save Changes"
                                : "Save Transaction"
                        }
                        onPress={handleSubmit}
                        loading={isSaving}
                        disabled={isSaving}
                        size="lg"
                        fullWidth
                    />
                </View>
            </View>

            <BottomSheet
                visible={calendarVisible}
                title="Transaction Date"
                onClose={() =>
                    setCalendarVisible(false)
                }
            >
                <Calendar
                    current={date
                        .toISOString()
                        .split("T")[0]}
                    onDayPress={day => {
                        setDate(
                            new Date(day.dateString),
                        );
                        setCalendarVisible(false);
                    }}
                    theme={{
                        backgroundColor: colors.surface,
                        calendarBackground: colors.surface,
                        textSectionTitleColor:
                        colors.textSecondary,
                        selectedDayBackgroundColor:
                        colors.primary,
                        selectedDayTextColor:
                        colors.white,
                        todayTextColor: colors.primary,
                        dayTextColor: colors.text,
                        textDisabledColor:
                        colors.textMuted,
                        arrowColor: colors.primary,
                        monthTextColor: colors.text,
                        indicatorColor: colors.primary,
                    }}
                />
            </BottomSheet>
        </AppScreen>
    );
};

export default AddTransactionScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    content: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },

    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    hero: {
        borderRadius: radius.md,
        padding: spacing.lg,
        alignItems: "center",
        overflow: "hidden",
        ...shadows.hero,
    },

    amountRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: spacing.sm,
    },

    currency: {
        fontSize: 32,
        fontWeight: "600",
        color: "rgba(255,255,255,.6)",
        marginRight: spacing.xs,
    },

    amount: {
        minWidth: 60,
        padding: 0,
        color: colors.white,
        fontSize: 44,
        fontWeight: "700",
        textAlign: "center",
    },

    typeRow: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: spacing.sm,
        gap: spacing.sm,
        marginHorizontal: spacing.sm,
    },

    typeTile: {
        width: "25%",
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.xs,
        backgroundColor: colors.background,
        borderRadius: radius.md,
    },

    typeTileActive: {
        borderWidth: 1,
        borderColor: colors.primary,
    },

    divider: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },

    rowAction: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        maxWidth: "100%",
    },

    note: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: spacing.md,
        backgroundColor: colors.background,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.border,
    },

    noteInput: {
        flex: 1,
        color: colors.text,
        fontSize: 14,
        paddingVertical: spacing.md,
        marginLeft: spacing.sm,
    },

    error: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        marginTop: spacing.sm,
    },

    errorText: {
        fontSize: 13,
    },

    footer: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
        backgroundColor: colors.background,
    },
});