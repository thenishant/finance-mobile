import React from "react";
import {ActivityIndicator, Pressable, StyleSheet, View,} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import {useNavigation} from "@react-navigation/native";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";

import {AppScreen} from "../../ui";
import {AppStackParamList} from "../../navigation/AppStack";
import {Spacer} from "../../components";
import {Button} from "../../components/Button";
import {Body, Heading} from "../../components/typography";
import MonthSelector from "../../components/common/ui/MonthSelector";

import {CategoryBreakdown} from "./components/CategoryBreakdown";

import {useAnalytics} from "../../hooks/useAnalytics";
import {useMonthStore} from "../../stores/useMonthStore";
import {colors, radius, spacing} from "../../design";

const AnalyticsScreen = () => {
    const navigation =
        useNavigation<
            NativeStackNavigationProp<AppStackParamList>
        >();

    const {year, month, prevMonth, nextMonth} =
        useMonthStore();

    /**
     * useAnalytics already reads the selected month from
     * the store. The old useMonthlyAnalytics module was
     * commented out entirely, so importing it crashed.
     */
    const {
        data,
        isLoading,
        isError,
        refetch,
    } = useAnalytics();

    const body = isLoading && !data ? (
        <View style={styles.center}>
            <ActivityIndicator color={colors.primary}/>

            <Spacer size="sm"/>

            <Body color="textSecondary">
                Loading analytics...
            </Body>
        </View>
    ) : isError && !data ? (
        <View style={styles.center}>
            <Heading align="center">
                Something went wrong
            </Heading>

            <Spacer size="sm"/>

            <Body color="textSecondary" align="center">
                Unable to load your analytics.
            </Body>

            <Spacer size="lg"/>

            <Button
                title="Retry"
                variant="secondary"
                onPress={() => refetch()}
            />
        </View>
    ) : !data?.expenseBreakdown?.length ? (
        <View style={styles.center}>
            <Heading align="center">
                No spending yet
            </Heading>

            <Spacer size="sm"/>

            <Body color="textSecondary" align="center">
                Add an expense to see your category
                breakdown for this month.
            </Body>
        </View>
    ) : (
        <CategoryBreakdown data={data}/>
    );

    return (
        <AppScreen keyboard={false}>
            <View style={styles.container}>
                <View style={styles.topBar}>
                    <View style={styles.monthSelector}>
                        <MonthSelector
                            year={year}
                            month={month}
                            onPrevious={prevMonth}
                            onNext={nextMonth}
                        />
                    </View>

                    <Pressable
                        onPress={() =>
                            navigation.navigate("Budgets")
                        }
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel="Budgets"
                        style={({pressed}) => [
                            styles.budgetsButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Ionicons
                            name="pie-chart-outline"
                            size={20}
                            color={colors.text}
                        />
                    </Pressable>
                </View>

                {body}
            </View>
        </AppScreen>
    );
};

export default AnalyticsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minHeight: 0,
    },

    topBar: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: spacing.sm,
    },

    monthSelector: {
        flex: 1,
    },

    budgetsButton: {
        width: 40,
        height: 40,
        marginLeft: spacing.sm,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        alignItems: "center",
        justifyContent: "center",
    },

    pressed: {
        opacity: 0.7,
    },

    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: spacing.lg,
    },
});
