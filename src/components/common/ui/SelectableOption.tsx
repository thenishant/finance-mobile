import React from "react";
import {Pressable, StyleSheet, View} from "react-native";

import {Ionicons} from "@expo/vector-icons";

import {Body} from "../../typography";

import {colors, spacing} from "../../../design";

interface SelectableOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
}

export const SelectableOption = ({
                                     label,
                                     selected,
                                     onPress,
                                 }: SelectableOptionProps) => {
    return (
        <Pressable
            onPress={onPress}
            style={[
                styles.option,
                selected &&
                styles.optionSelected,
            ]}
        >
            <View
                style={[
                    styles.checkbox,
                    selected && styles.checkboxSelected,
                ]}
            >
                {selected && (
                    <Ionicons
                        name="checkmark"
                        size={16}
                        color={colors.background}
                    />
                )}
            </View>

            <Body
                numberOfLines={1}
                style={[
                    styles.label,
                    selected && styles.labelSelected,
                ]}
            >
                {label}
            </Body>

        </Pressable>
    );
};

const styles = StyleSheet.create({
    option: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 52,
        paddingVertical: spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },

    optionSelected: {},

    checkbox: {
        width: spacing.xl,
        height: spacing.xl,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: colors.textSecondary,
        alignItems: "center",
        justifyContent: "center",
        marginRight: spacing.md,
    },

    checkboxSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },

    label: {
        flex: 1,
        color: colors.textSecondary,
    },

    labelSelected: {
        color: colors.text,
    },
});
