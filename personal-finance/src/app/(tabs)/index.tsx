
import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import MonthlySummary from '@/components/dashboard/monthly-summary';
import CategoryExpenses from '@/components/dashboard/category-expenses';
import CategoryBudget from '@/components/dashboard/category-budget';
import RecentTransactions from '@/components/dashboard/recent-transactions';

import { COLORS } from '@/constants/theme';

import { getDatabase } from '@/database/database';

import { getCategories } from '@/database/repositories/category-repository';

import {
  getTransactions,
} from '@/database/repositories/transaction-repository';

import {
  ensureMonthlyBudget,
} from '@/features/budget/ensure-monthly-budget';

type DashboardExpense = {
  id: number;
  name: string;
  amount: number;
  color: string;
};

type DashboardCategory = {
  id: number;
  name: string;
  allocated: number;
  spent: number;
};

type DashboardTransaction = {
  id: number;
  description: string;
  category: string;
  categoryIcon: string;
  categoryColor: string;
  amount: number;
  date: string;
};

export default function DashboardScreen() {
  const [year] = useState(() => new Date().getFullYear());
  const [month] = useState(() => new Date().getMonth() + 1);

  const [budget, setBudget] = useState(0);
  const [spent, setSpent] = useState(0);

  const [expenses, setExpenses] = useState<DashboardExpense[]>([]);
  const [categories, setCategories] = useState<DashboardCategory[]>([]);
  const [transactions, setTransactions] = useState<DashboardTransaction[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const monthName = new Date(year, month - 1, 1)
    .toLocaleDateString('es-UY', {
      month: 'long',
      year: 'numeric',
    });

  const formattedMonth =
    monthName.charAt(0).toUpperCase() + monthName.slice(1);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadDashboard() {
        try {
          setIsLoading(true);

          const database = await getDatabase();

          const savedCategories = await getCategories(database);

          const currentBudget = await ensureMonthlyBudget(
            database,
            year,
            month,
            savedCategories,
          );

          const savedTransactions = await getTransactions(
            database,
            currentBudget.id,
          );

          if (!isActive) {
            return;
          }

          const totalSpent = savedTransactions.reduce(
            (total, transaction) => total + transaction.amount,
            0,
          );

          setBudget(currentBudget.totalAmount);
          setSpent(totalSpent);

          const categoryExpenses = savedCategories
            .map((category) => {
              const monthlyCategory = currentBudget.categories.find(
                (item) => item.categoryId === category.id,
              );

              return {
                id: category.id,
                name: category.name,
                amount: monthlyCategory?.spent ?? 0,
                color: category.color,
              };
            })
            .filter((category) => category.amount > 0);

          setExpenses(categoryExpenses);

          const categoryBudgets = savedCategories
            .filter((category) => category.isActive)
            .flatMap((category) => {
              const monthlyCategory = currentBudget.categories.find(
                (item) => item.categoryId === category.id,
              );

              if (!monthlyCategory) {
                return [];
              }

              return [
                {
                  id: category.id,
                  name: category.name,
                  allocated: monthlyCategory.allocated,
                  spent: monthlyCategory.spent,
                },
              ];
            });

          setCategories(categoryBudgets);

          const recentTransactions = savedTransactions
            .slice(0, 3)
            .map((transaction) => {
              const date = new Date(
                `${transaction.occurredOn}T12:00:00`,
              );

              return {
                id: transaction.id,
                description: transaction.description,
                category: transaction.categoryName,
                categoryIcon: transaction.categoryIcon,
                categoryColor: transaction.categoryColor,
                amount: transaction.amount,
                date: date.toLocaleDateString('es-UY', {
                  day: 'numeric',
                  month: 'short',
                }),
              };
            });

          setTransactions(recentTransactions);
        } catch (error) {
          console.error('Error loading dashboard:', error);

          if (isActive) {
            Alert.alert(
              'Error',
              'No se pudo cargar el Dashboard.',
            );
          }
        } finally {
          if (isActive) {
            setIsLoading(false);
          }
        }
      }

      loadDashboard();

      return () => {
        isActive = false;
      };
    }, [year, month]),
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Cargando Dashboard...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <MonthlySummary
        month={formattedMonth}
        budget={budget}
        spent={spent}
      />

      <CategoryExpenses expenses={expenses} />

      <CategoryBudget categories={categories} />

      <RecentTransactions transactions={transactions} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    gap: 16,
    paddingTop: 60,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 14,
  },
});
