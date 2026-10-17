import React from "react";
import {Pressable, StyleSheet, View,} from "react-native";

import {Body, Caption,} from "../../typography";

import {colors, spacing,} from "../../../design";

interface Props {
    title: string;
    subtitle?: string;
    selected: boolean;
    onPress: () => void;
}

export const SortOption = ({
                               title,
                               subtitle,
                               selected,
                               onPress,
                           }: Props) => {
    return (
        <Pressable
            onPress={onPress}
            style={styles.option}
        >
            <View
                style={[
                    styles.radio,
                    selected && styles.radioSelected,
                ]}
            >
                {selected && (
                    <View style={styles.radioDot}/>
                )}
            </View>

            <View style={styles.content}>
                <Body color={selected ? "text" : "textSecondary"}>
                    {title}
                </Body>

                {subtitle && (
                    <Caption color="muted">
                        {subtitle}
                    </Caption>
                )}
            </View>

        </Pressable>
    );
};

const styles = StyleSheet.create({
    option: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 64,
        paddingVertical: spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },

    radio: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 2,
        borderColor: colors.textSecondary,
        alignItems: "center",
        justifyContent: "center",
        marginRight: spacing.md,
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

    content: {
        flex: 1,
    },
});
