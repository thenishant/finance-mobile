import React, {useEffect} from "react";
import {createNativeStackNavigator} from "@react-navigation/native-stack";
import {useQueryClient} from "@tanstack/react-query";

import {MainTabs} from "./MainTabs";
import AddTransactionScreen from "../screens/transactions/AddTransactionScreen";
import {SelectCategoryScreen} from "../screens/categories/SelectCategoryScreen";
import {SelectAccountScreen} from "../screens/accounts/SelectFinancialAccountScreen";
import {CreateAccountScreen} from "../screens/accounts/CreateAccountScreen";
import {CreateCategoryScreen} from "../screens/categories/CreateCategoryScreen";
import {InvestmentScreen} from "../screens/investment/InvestmentScreen";
import {AccountSettingsScreen} from "../screens/settings/AccountSettingsScreen";
import {BudgetsScreen} from "../screens/budgets/BudgetsScreen";

import {Transaction, TransactionType} from "../types/transaction";
import TransactionDetailScreen from "../screens/transactions/TransactionDetailScreen";
import {AccountDetailScreen} from "../screens/accounts/AccountDetailScreen";
import {LeafCategory} from "../types/category";
import {FinancialAccount} from "../types/api.types";

export type AppStackParamList = {
    Tabs: undefined;
    AddTransaction: { mode?: "create" | "edit"; transactionId?: string; } | undefined;
    TransactionDetail: undefined
    SelectCategory: { type: Transaction["type"]; onSelect: (category: LeafCategory) => void; };
    SelectAccount: { mode: "source" | "destination"; onSelect: (account: FinancialAccount) => void; };
    AccountDetail: { accountId: string },
    ManageCategories: undefined;
    CreateAccount: undefined;
    CreateCategory: { type: TransactionType };
    Investment: undefined;
    AccountSettings: undefined;
    Budgets: undefined;
};

const Stack =
    createNativeStackNavigator<AppStackParamList>();

export const AppStack = () => {
    const queryClient = useQueryClient();

    useEffect(() => {
        queryClient.prefetchQuery({
            queryKey: ["transactions"],
            // queryFn: transactionService.getAll,
        });
    }, []);

    return (
        <Stack.Navigator
            screenOptions={{
                headerTitleAlign: "center",
                headerBackButtonDisplayMode: "minimal",
            }}
        >
            <Stack.Screen
                name="Tabs"
                component={MainTabs}
                options={{
                    headerShown: false,
                }}
            />

            <Stack.Screen
                name="AddTransaction"
                component={AddTransactionScreen}
                
            />

            <Stack.Screen
                name="TransactionDetail"
                component={TransactionDetailScreen}
            />

            <Stack.Screen
                name="SelectAccount"
                component={SelectAccountScreen}
                options={{
                    title: "Select Account",
                }}
            />

            <Stack.Screen
                name="AccountDetail"
                component={AccountDetailScreen}
                options={{title: "Account"}}
            />

            <Stack.Screen
                name="SelectCategory"
                component={SelectCategoryScreen}
                options={{
                    title: "Select Category",
                }}
            />

            <Stack.Screen
                name="CreateAccount"
                component={CreateAccountScreen}
                options={{
                    title: "Create Account",
                }}
            />

            <Stack.Screen
                name="CreateCategory"
                component={CreateCategoryScreen}
                options={{
                    title: "Create Category",
                }}
            />

            <Stack.Screen
                name="Investment"
                component={InvestmentScreen}
                options={{
                    title: "Investment",
                }}
            />

            <Stack.Screen
                name="Budgets"
                component={BudgetsScreen}
                options={{
                    title: "Budgets",
                }}
            />

            <Stack.Screen
                name="AccountSettings"
                component={AccountSettingsScreen}
                options={{
                    title: "Account Settings",
                    headerShown: false,
                }}
            />
        </Stack.Navigator>
    );
};
