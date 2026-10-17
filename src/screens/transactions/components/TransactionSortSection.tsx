import React from "react";
import {StyleSheet, View} from "react-native";

import {Button} from "../../../components/Button";
import {colors, spacing} from "../../../design";

interface Props {
    children: React.ReactNode;
    onApply: () => void;
}

export const TransactionSortSection = ({
                                           children,
                                           onApply,
                                       }: Props) => {
    return (
        <View style={styles.container}>
            <View style={styles.options}>
                {children}
            </View>

            <Button
                title="Apply"
                size="lg"
                onPress={onApply}
                fullWidth
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: spacing.lg,
        paddingBottom: spacing.sm,
    },

    options: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
    },
});
