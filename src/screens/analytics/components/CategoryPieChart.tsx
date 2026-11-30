import React, {useMemo} from "react";
import {Pressable, StyleSheet, View} from "react-native";
import {Group} from "@shopify/react-native-skia";
import {Pie, PolarChart} from "victory-native";

import {Caption, Label, Title} from "../../../components/typography";
import {getCategoryMeta} from "../../../design/categoryMeta";
import {colors} from "../../../design";
import {formatCurrency} from "../../../utils/currency";

interface Slice {
    category: string;
    total: number;
    percent: number;
}

interface Props {
    slices: Slice[];
    totalExpense: number;
    selectedCategory: string | null;
    onSelect: (category: string | null) => void;
    size?: number;
    innerRadiusPercent?: number;
}

// Skia measures angles clockwise from 3 o'clock; start at 12 o'clock.
const START_ANGLE = -90;
const FULL_SWEEP = 360;

const normalise = (deg: number) => ((deg % FULL_SWEEP) + FULL_SWEEP) % FULL_SWEEP;

export const CategoryPieChart = ({
                                     slices,
                                     totalExpense,
                                     selectedCategory,
                                     onSelect,
                                     size = 224,
                                     innerRadiusPercent = 66,
                                 }: Props) => {
    const selectedIndex = slices.findIndex(
        (slice) => slice.category === selectedCategory,
    );
    const selected = selectedIndex >= 0 ? slices[selectedIndex] : null;

    const data = useMemo(
        () =>
            slices.map((slice) => ({
                label: slice.category,
                value: slice.total,
                color: getCategoryMeta(slice.category).color,
            })),
        [slices],
    );

    const outerRadius = size / 2;
    const innerRadius = (innerRadiusPercent / 100) * outerRadius;

    /**
     * Maps a touch point to the slice under it. Each slice's sweep is
     * recomputed from its share of the total, in the same order the
     * chart draws them.
     */
    const handlePress = (x: number, y: number) => {
        const dx = x - outerRadius;
        const dy = y - outerRadius;
        const distance = Math.hypot(dx, dy);

        if (distance < innerRadius || distance > outerRadius) {
            onSelect(null);
            return;
        }

        const angle = normalise(
            (Math.atan2(dy, dx) * 180) / Math.PI - START_ANGLE,
        );

        let cursor = 0;
        for (const slice of slices) {
            const sweep = (slice.percent / 100) * FULL_SWEEP;
            if (angle >= cursor && angle < cursor + sweep) {
                onSelect(
                    slice.category === selectedCategory
                        ? null
                        : slice.category,
                );
                return;
            }
            cursor += sweep;
        }
    };

    return (
        <Pressable
            style={[styles.container, {width: size, height: size}]}
            onPress={(event) =>
                handlePress(
                    event.nativeEvent.locationX,
                    event.nativeEvent.locationY,
                )
            }
        >
            <PolarChart
                data={data}
                labelKey="label"
                valueKey="value"
                colorKey="color"
                explicitSize={{width: size, height: size}}
            >
                <Pie.Chart innerRadius={`${innerRadiusPercent}%`} startAngle={START_ANGLE}>
                    {({slice}) => {
                        const index = data.findIndex(
                            (datum) => datum.label === slice.label,
                        );
                        const isDimmed =
                            selectedIndex >= 0 && index !== selectedIndex;

                        return (
                            <Group opacity={isDimmed ? 0.28 : 1}>
                                <Pie.Slice
                                    animate={{type: "spring", stiffness: 220, damping: 22}}
                                />
                                <Pie.SliceAngularInset
                                    angularInset={{
                                        angularStrokeWidth: 3,
                                        angularStrokeColor: colors.surface,
                                    }}
                                />
                            </Group>
                        );
                    }}
                </Pie.Chart>
            </PolarChart>

            <View
                pointerEvents="none"
                style={[
                    styles.centerLabel,
                    {width: innerRadius * 1.7},
                ]}
            >
                {selected ? (
                    <>
                        <Label color="textSecondary">
                            {selected.category.toUpperCase()}
                        </Label>
                        <Title weight="bold">
                            {formatCurrency(selected.total)}
                        </Title>
                        <Caption color="textSecondary">
                            {selected.percent.toFixed(0)}% of spend
                        </Caption>
                    </>
                ) : (
                    <>
                        <Label color="textSecondary">TOTAL SPENT</Label>
                        <Title weight="bold">
                            {formatCurrency(totalExpense)}
                        </Title>
                    </>
                )}
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
    },
    centerLabel: {
        position: "absolute",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
    },
});
