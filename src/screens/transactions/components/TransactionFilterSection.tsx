import React from "react";
import {Modal, Pressable, StyleSheet, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {Ionicons} from "@expo/vector-icons";

import {Body, Heading} from "../../../components/typography";
import {colors, spacing} from "../../../design";
import {SelectableOption} from "../../../components/common/ui";
import {Button} from "../../../components/Button";

export interface FilterOption {
    label: string;
    selected: boolean;
    onPress: () => void;
    icon?: any;
}

export interface Filter {
    title: string;
    options: FilterOption[];
}

interface Props {
    visible: boolean;
    filter: Filter;
    onClose: () => void;
    onReset?: () => void;
    onApply?: () => void;
}

export const TransactionFilterSection = ({
                                             visible,
                                             filter,
                                             onClose,
                                             onReset,
                                             onApply,
                                         }: Props) => {
    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Pressable
                        onPress={onClose}
                        hitSlop={10}
                        style={styles.backButton}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={26}
                            color={colors.text}
                        />
                    </Pressable>

                    <View style={styles.headerTitle}>
                        <Heading>Filters</Heading>
                    </View>

                    <Pressable
                        onPress={onReset}
                        disabled={!onReset}
                        hitSlop={8}
                    >
                        <Body
                            weight="semibold"
                            color="primary"
                        >
                            Clear all
                        </Body>
                    </Pressable>
                </View>

                <View style={styles.content}>
                    <View style={styles.sidebar}>
                        <View style={styles.sidebarItem}>
                            <Body weight="semibold" color="primary">
                                Type
                            </Body>
                        </View>
                    </View>

                    <View style={styles.optionsPane}>
                        {filter.options.map(option => (
                            <SelectableOption
                                key={option.label}
                                label={option.label}
                                selected={option.selected}
                                onPress={option.onPress}
                            />
                        ))}
                    </View>
                </View>

                {onApply && (
                    <View style={styles.footer}>
                        <Button
                            title="Apply filters"
                            variant="primary"
                            size="lg"
                            onPress={onApply}
                            fullWidth
                        />
                    </View>
                )}
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    header: {
        minHeight: 64,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: spacing.lg,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },

    backButton: {
        marginRight: spacing.md,
    },

    headerTitle: {
        flex: 1,
    },

    content: {
        flex: 1,
        flexDirection: "row",
    },

    sidebar: {
        width: "25%",
        backgroundColor: colors.surface,
        paddingTop: spacing.md,
        borderRightWidth: StyleSheet.hairlineWidth,
        borderRightColor: colors.border,
    },

    sidebarItem: {
        minHeight: spacing.xl,
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },

    optionsPane: {
        flex: 1,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
    },

    footer: {
        padding: spacing.lg,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
    },
});
