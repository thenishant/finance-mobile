import React, {useState} from "react";
import {Modal, Pressable, ScrollView, StyleSheet, View,} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {Ionicons} from "@expo/vector-icons";

import {Body, Heading} from "../../../components/typography";
import {colors, spacing} from "../../../design";
import {Button} from "../../../components/Button";

type FilterOption = {
    label: string;
    selected: boolean;
    onPress: () => void;
};

type FilterGroup = {
    title: string;
    options: FilterOption[];
};

type Props = {
    visible: boolean;
    filters: FilterGroup[];
    onClose: () => void;
    onReset: () => void;
    onApply: () => void;
};

export const TransactionFilterSection = ({
                                             visible,
                                             filters,
                                             onClose,
                                             onReset,
                                             onApply,
                                         }: Props) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const activeFilter = filters[activeIndex] ?? filters[0];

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
                        {filters.map((filter, index) => {
                            const active = index === activeIndex;

                            return (
                                <Pressable
                                    key={filter.title}
                                    onPress={() =>
                                        setActiveIndex(index)
                                    }
                                    style={[
                                        styles.sidebarItem,
                                        active &&
                                        styles.sidebarItemActive,
                                    ]}
                                >
                                    <Body
                                        weight={
                                            active
                                                ? "semibold"
                                                : "regular"
                                        }
                                        color={active ? "primary" : "textSecondary"}
                                    >
                                        {filter.title}
                                    </Body>
                                </Pressable>
                            );
                        })}
                    </View>

                    <ScrollView
                        style={styles.optionsPane}
                        contentContainerStyle={
                            styles.optionsContent
                        }
                        showsVerticalScrollIndicator={false}
                    >
                        {activeFilter?.options.map(option => (
                            <Pressable
                                key={option.label}
                                onPress={option.onPress}
                                style={styles.option}
                            >
                                <Body
                                    weight={
                                        option.selected
                                            ? "semibold"
                                            : "regular"
                                    }
                                >
                                    {option.label}
                                </Body>

                                <View
                                    style={[
                                        styles.radio,
                                        option.selected &&
                                        styles.radioSelected,
                                    ]}
                                >
                                    {option.selected && (
                                        <View
                                            style={
                                                styles.radioDot
                                            }
                                        />
                                    )}
                                </View>
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.footer}>
                    <Button
                        title="Apply filters"
                        variant="primary"
                        size="lg"
                        onPress={onApply}
                        fullWidth
                    />
                </View>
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
        width: "40%",
        backgroundColor: colors.surface,
        paddingTop: spacing.md,
        // borderRightWidth: StyleSheet.hairlineWidth,
        borderRightColor: colors.border,
    },

    sidebarItem: {
        minHeight: 64,
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
        borderLeftWidth: 4,
        borderLeftColor: "transparent",
    },

    sidebarItemActive: {
        backgroundColor: colors.background,
        borderLeftColor: colors.primary,
    },

    optionsPane: {
        flex: 1,
    },

    optionsContent: {
        padding: spacing.lg,
        gap: spacing.sm,
    },

    option: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },

    radio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: colors.textMuted,
    },

    radioSelected: {
        borderColor: colors.primary,
    },

    radioDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.primary,
    },

    footer: {
        padding: spacing.lg,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
    },
});