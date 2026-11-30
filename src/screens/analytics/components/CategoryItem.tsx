import React, {useState} from "react";
import {Pressable, StyleSheet, View,} from "react-native";
import {Feather, Ionicons} from "@expo/vector-icons";

import {Body, Caption} from "../../../components/typography";
import {colors, radius, spacing} from "../../../design";
import {formatCurrency} from "../../../utils/currency";

interface Child {
    id: string;
    name: string;
    total: number;
}

interface Props {
    category: string;
    total: number;
    percent: number;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    highlighted: boolean;
    children: Child[];
}

export const CategoryItem = ({
                                 category,
                                 total,
                                 percent,
                                 icon,
                                 color,
                                 highlighted,
                                 children,
                             }: Props) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <View
            style={[
                styles.card,
                highlighted && {
                    borderColor: `${color}99`,
                    backgroundColor: `${color}14`,
                },
            ]}
        >
            <Pressable
                onPress={() => setExpanded(!expanded)}
                accessibilityRole="button"
                accessibilityState={{expanded}}
                style={styles.pressable}
            >
                <View style={[styles.iconTile, {backgroundColor: `${color}26`}]}>
                    <Ionicons name={icon} size={18} color={color}/>
                </View>

                <View style={styles.titleBlock}>
                    <Body weight="semibold">{category}</Body>
                    <Caption color="textSecondary">
                        {children.length} {children.length === 1 ? "item" : "items"} · {percent.toFixed(0)}%
                    </Caption>
                </View>

                <View style={styles.amountBlock}>
                    <Body weight="semibold">{formatCurrency(total)}</Body>
                    <Feather
                        name={expanded ? "chevron-up" : "chevron-down"}
                        size={16}
                        color={colors.textMuted}
                    />
                </View>
            </Pressable>

            {expanded && (
                <View style={styles.children}>
                    {children.map((child) => (
                        <View key={child.id} style={styles.childRow}>
                            <View style={[styles.childDot, {backgroundColor: color}]}/>
                            <Caption color="textSecondary" style={styles.childName}>
                                {child.name}
                            </Caption>
                            <Caption weight="medium">
                                {formatCurrency(child.total)}
                            </Caption>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.divider,
        overflow: "hidden",
    },
    pressable: {
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.md,
        gap: spacing.md,
    },
    iconTile: {
        width: 40,
        height: 40,
        borderRadius: radius.md,
        alignItems: "center",
        justifyContent: "center",
    },
    titleBlock: {
        flex: 1,
        gap: spacing.xxs,
    },
    amountBlock: {
        alignItems: "flex-end",
        gap: spacing.xs,
    },
    children: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.md,
        paddingLeft: spacing.md + 40 + spacing.md,
        gap: spacing.sm,
    },
    childRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingTop: spacing.sm,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
    },
    childDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    childName: {
        flex: 1,
    },
});
