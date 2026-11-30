import React, {useState} from "react";
import {StyleSheet, View,} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import {useSafeAreaInsets} from "react-native-safe-area-context";

import {AppScreen} from "../../ui";
import {Spacer} from "../../components";
import {Caption} from "../../components/typography";
import {Button} from "../../components/Button";
import {Input, PillGroup} from "../../components/common/ui";
import SectionCard from "../../components/common/SectionCard";

import {AppStackParamList} from "../../navigation/AppStack";

import {
    ACCOUNT_TYPE_OPTIONS,
    FinancialAccountType,
} from "../../types/financialAccount";

import {financialAccountService} from "../../services/account.service";

import {colors, spacing} from "../../design";

type Nav = NativeStackNavigationProp<AppStackParamList>;

export const CreateAccountScreen = () => {
    const navigation = useNavigation<Nav>();
    const queryClient = useQueryClient();
    const insets = useSafeAreaInsets();

    const [name, setName] = useState("");
    const [balance, setBalance] = useState("");
    const [last4, setLast4] = useState("");
    const [type, setType] =
        useState<FinancialAccountType>("BANK_ACCOUNT");

    const canSave =
        !!name.trim() && last4.trim().length === 4;

    const mutation = useMutation({
        mutationFn: financialAccountService.create,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["financial-accounts"],
            });

            navigation.goBack();
        },
    });

    const handleSave = () => {
        if (!canSave) {
            return;
        }

        mutation.mutate({
            name: name.trim(),
            type,
            last4: last4.trim(),
            currentBalance: Number(balance || 0),
        });
    };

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
                    <SectionCard title="Account Type">
                        <PillGroup
                            variant="grid"
                            data={ACCOUNT_TYPE_OPTIONS}
                            value={type}
                            onChange={setType}
                        />
                    </SectionCard>

                    <Spacer size="md"/>

                    <SectionCard title="Details">
                        <View style={styles.field}>
                            <Caption color="textSecondary">Account name</Caption>
                            <Input
                                placeholder="e.g. HDFC Salary Account"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>

                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Caption color="textSecondary">Current balance</Caption>
                                <Input
                                    placeholder="0"
                                    keyboardType="numeric"
                                    value={balance}
                                    onChangeText={setBalance}
                                />
                            </View>

                            <View style={styles.half}>
                                <Caption color="textSecondary">Last 4 digits</Caption>
                                <Input
                                    placeholder="1234"
                                    keyboardType="number-pad"
                                    value={last4}
                                    onChangeText={(text) =>
                                        setLast4(text.replace(/\D/g, "").slice(0, 4))
                                    }
                                />
                            </View>
                        </View>
                    </SectionCard>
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
                            mutation.isPending
                                ? "Creating..."
                                : "Create Account"
                        }
                        onPress={handleSave}
                        loading={mutation.isPending}
                        disabled={mutation.isPending || !canSave}
                        size="lg"
                        fullWidth
                    />
                </View>
            </View>
        </AppScreen>
    );
};

export default CreateAccountScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
        paddingBottom: spacing.xl,
    },
    field: {
        gap: spacing.xs,
    },
    row: {
        flexDirection: "row",
        gap: spacing.md,
    },
    half: {
        flex: 1,
        gap: spacing.xs,
    },
    footer: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
        backgroundColor: colors.background,
    },
});
