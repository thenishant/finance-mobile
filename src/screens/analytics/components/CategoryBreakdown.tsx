import React, {useRef, useState} from "react";
import {FlatList, StyleSheet, View} from "react-native";
import {CategoryItem} from "./CategoryItem";
import {CategoryPieChart} from "./CategoryPieChart";
import {Body, Label} from "../../../components/typography";
import {getCategoryMeta} from "../../../design/categoryMeta";
import {colors, radius, spacing} from "../../../design";

interface Child {
    id: string;
    name: string;
    total: number;
}

interface Category {
    category: string;
    total: number;
    children: Child[];
}

interface Props {
    data: {
        totalExpense: number;
        expenseBreakdown: Category[];
    };
}

export const CategoryBreakdown = ({data}: Props) => {
    const {totalExpense, expenseBreakdown} = data;
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const listRef = useRef<FlatList<Category>>(null);

    const percentOf = (total: number) =>
        totalExpense ? (total / totalExpense) * 100 : 0;

    const largest = expenseBreakdown.reduce<Category | null>(
        (top, item) => (!top || item.total > top.total ? item : top),
        null,
    );

    const handleSelect = (category: string | null) => {
        setSelectedCategory(category);

        if (!category) {
            return;
        }

        const index = expenseBreakdown.findIndex(
            (item) => item.category === category,
        );
        if (index >= 0) {
            listRef.current?.scrollToIndex({index, animated: true, viewPosition: 0});
        }
    };

    const header = (
        <View style={styles.header}>
            <View style={styles.hero}>
                <CategoryPieChart
                    slices={expenseBreakdown.map((item) => ({
                        category: item.category,
                        total: item.total,
                        percent: percentOf(item.total),
                    }))}
                    totalExpense={totalExpense}
                    selectedCategory={selectedCategory}
                    onSelect={handleSelect}
                />

                <View style={styles.insightRow}>
                    <View style={styles.insight}>
                        <Label color="textSecondary">CATEGORIES</Label>
                        <Body weight="semibold">{expenseBreakdown.length}</Body>
                    </View>

                    <View style={styles.insightDivider}/>

                    <View style={styles.insight}>
                        <Label color="textSecondary">LARGEST</Label>
                        <Body weight="semibold">
                            {largest ? largest.category : "—"}
                        </Body>
                    </View>
                </View>
            </View>

            <Label color="textMuted" style={styles.sectionLabel}>
                BY CATEGORY
            </Label>
        </View>
    );

    return (
        <FlatList
            ref={listRef}
            data={expenseBreakdown}
            keyExtractor={(item) => item.category}
            contentContainerStyle={styles.list}
            onScrollToIndexFailed={() => {}}
            ListHeaderComponent={header}
            ItemSeparatorComponent={() => <View style={styles.separator}/>}
            renderItem={({item}) => {
                const meta = getCategoryMeta(item.category);

                return (
                    <CategoryItem
                        category={item.category}
                        total={item.total}
                        percent={percentOf(item.total)}
                        icon={meta.icon}
                        color={meta.color}
                        highlighted={item.category === selectedCategory}
                        children={item.children}
                    />
                );
            }}
        />
    );
};

const styles = StyleSheet.create({
    list: {
        paddingBottom: spacing.xxl,
    },
    header: {
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    hero: {
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.divider,
        backgroundColor: colors.surface,
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        alignItems: "center",
    },
    insightRow: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "stretch",
        marginTop: spacing.lg,
        paddingTop: spacing.md,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.divider,
    },
    insight: {
        flex: 1,
        alignItems: "center",
        gap: spacing.xxs,
    },
    insightDivider: {
        width: StyleSheet.hairlineWidth,
        height: 28,
        backgroundColor: colors.divider,
    },
    sectionLabel: {
        paddingHorizontal: spacing.xs,
    },
    separator: {
        height: spacing.sm,
    },
});
