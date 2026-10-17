import React from "react";
import {ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View,} from "react-native";

import {TransactionGroup} from "./TransactionGroup";

import {GroupedTransaction, Transaction,} from "../../../types/transaction";

import {Body, Label} from "../../../components/typography";

import {colors, spacing,} from "../../../design";

interface ListControl {
    label: string;
    onPress: () => void;
    active?: boolean;
}

interface Props {
    data: GroupedTransaction[];

    isLoading: boolean;
    refreshing: boolean;

    onRefresh: () => void;
    onDelete: (id: string) => void;
    onPress: (transaction: Transaction) => void;

    controls: ListControl[];
}

export const TransactionList = ({
                                    data,
                                    isLoading,
                                    refreshing,
                                    onRefresh,
                                    onDelete,
                                    onPress,
                                    controls,
                                }: Props) => {
    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Body color="muted">
                    Loading transactions...
                </Body>
            </View>
        );
    }

    return (
        <FlatList
            data={data}
            keyExtractor={item => item.date}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
                styles.content,
                !data.length && styles.emptyContent,
            ]}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.primary}
                />
            }
            ListHeaderComponent={
                <View style={styles.controls}>
                    {controls.map(control => (
                        <Pressable
                            key={control.label}
                            onPress={control.onPress}
                            hitSlop={8}
                            style={styles.control}
                        >
                            <Label
                                color={
                                    control.active
                                        ? "primary"
                                        : "muted"
                                }
                            >
                                {control.label}
                            </Label>
                        </Pressable>
                    ))}
                </View>
            }
            ListEmptyComponent={
                <View style={styles.empty}>
                    <Body weight="regular">
                        No transactions yet
                    </Body>

                    <Body color="muted">
                        Your transactions will appear here.
                    </Body>
                </View>
            }
            renderItem={({item}) => (
                <TransactionGroup
                    date={item.date}
                    transactions={item.transactions}
                    onDelete={onDelete}
                    onPress={onPress}
                />
            )}
        />
    );
};

const styles = StyleSheet.create({
    content: {
        paddingBottom: spacing.xl,
    },

    controls: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingTop: spacing.xs,
        paddingBottom: spacing.xs,
    },

    control: {
        paddingVertical: spacing.xs,
    },

    emptyContent: {
        flexGrow: 1,
    },

    empty: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
    },

    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
    },
});
