
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { COLORS } from '@/constants/theme';

import BudgetSummary from '@/components/budget/budget-summary';
import CategoryBudgetList, {
  BudgetCategory,
} from '@/components/budget/category-budget-list';
import MonthSelector from '@/components/budget/month-selector';
import CategoryModal from '@/components/budget/category-modal';
import MonthlyBudgetModal from '@/components/budget/monthly-budget-modal';

import type { Category } from '@/features/budget/types';
import type { SavedMonthlyBudget } from '@/database/repositories/monthly-budget-repository';

import { getDatabase } from '@/database/database';

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategoryFromMonth,
} from '@/database/repositories/category-repository';

import {
  getMonthlyBudget,
  setCategoryAllocation,
  updateMonthlyBudgetTotal,
} from '@/database/repositories/monthly-budget-repository';

import { ensureMonthlyBudget } from '@/features/budget/ensure-monthly-budget';

export default function BudgetScreen() {
  const router = useRouter();

  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);

  const [categories, setCategories] = useState<Category[]>([]);

  const [currentBudget, setCurrentBudget] =
    useState<SavedMonthlyBudget | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [monthlyBudgetModalVisible, setMonthlyBudgetModalVisible] =
    useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<BudgetCategory | null>(null);

  const loadBudget = useCallback(async () => {
    try {
      setIsLoading(true);

      const database = await getDatabase();

      const savedCategories = await getCategories(database);

      const budget = await ensureMonthlyBudget(
        database,
        year,
        month,
        savedCategories,
      );

      setCategories(savedCategories);
      setCurrentBudget(budget);
    } catch (error) {
      console.error('Error loading budget:', error);

      if (Platform.OS === 'web') {
        window.alert('No se pudo cargar el presupuesto.');
      } else {
        Alert.alert(
          'Error',
          'No se pudo cargar el presupuesto.',
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      async function refreshBudget() {
        await loadBudget();
      }

      refreshBudget();
    }, [loadBudget]),
  );

  const categoryList: BudgetCategory[] = categories
    .filter((category) => {
      if (!category.isActive) {
        return false;
      }

      const currentMonthDate = year * 12 + month;

      if (
        category.createdYear !== undefined &&
        category.createdMonth !== undefined
      ) {
        const createdDate =
          category.createdYear * 12 + category.createdMonth;

        if (createdDate > currentMonthDate) {
          return false;
        }
      }

      if (
        category.deletedYear !== undefined &&
        category.deletedMonth !== undefined
      ) {
        const deletedDate =
          category.deletedYear * 12 + category.deletedMonth;

        if (deletedDate <= currentMonthDate) {
          return false;
        }
      }

      return true;
    })
    .flatMap((category) => {
      const monthlyCategory = currentBudget?.categories.find(
        (item) => item.categoryId === category.id,
      );

      if (!monthlyCategory) {
        return [];
      }

      return [
        {
          ...category,
          allocated: monthlyCategory.allocated,
          spent: monthlyCategory.spent,
        },
      ];
    });

  const totalBudget = currentBudget?.totalAmount ?? 0;

  const totalSpent = categoryList.reduce(
    (total, category) => total + category.spent,
    0,
  );

  const totalAllocated = categoryList.reduce(
    (total, category) => total + category.allocated,
    0,
  );

  const unallocated = totalBudget - totalAllocated;

  const formatAmount = (amount: number) =>
    `$${amount.toLocaleString('es-UY')}`;

  function changeMonth(direction: number) {
    const date = new Date(year, month - 1 + direction, 1);

    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
  }

  function handleCategoryPress(category: BudgetCategory) {
    setSelectedCategory(category);
    setModalVisible(true);
  }

  function handleNewCategory() {
    setSelectedCategory(null);
    setModalVisible(true);
  }

  function handleBudgetPress() {
    setMonthlyBudgetModalVisible(true);
  }

  async function handleSaveMonthlyBudget(amount: number) {
    if (isSaving || !currentBudget) {
      return;
    }

    try {
      setIsSaving(true);

      const database = await getDatabase();

      await updateMonthlyBudgetTotal(
        database,
        currentBudget.id,
        amount,
      );

      setCurrentBudget((current) =>
        current
          ? {
              ...current,
              totalAmount: amount,
            }
          : current,
      );

      setMonthlyBudgetModalVisible(false);
    } catch (error) {
      console.error('Error saving monthly budget:', error);

      if (Platform.OS === 'web') {
        window.alert('No se pudo guardar el presupuesto mensual.');
      } else {
        Alert.alert(
          'Error',
          'No se pudo guardar el presupuesto mensual.',
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveCategory(
    category: Omit<BudgetCategory, 'spent'>,
  ) {
    if (isSaving) {
      return;
    }

    try {
      setIsSaving(true);

      const database = await getDatabase();

      const existingCategory = categories.find(
        (item) => item.id === category.id,
      );

      const budget = await ensureMonthlyBudget(
        database,
        year,
        month,
        categories,
      );

      if (existingCategory) {
        await updateCategory(database, {
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
        });

        await setCategoryAllocation(
          database,
          budget.id,
          category.id,
          category.allocated,
        );
      } else {
        const newCategoryId = await createCategory(
          database,
          {
            name: category.name,
            icon: category.icon,
            color: category.color,
            createdYear: year,
            createdMonth: month,
          },
        );

        await setCategoryAllocation(
          database,
          budget.id,
          newCategoryId,
          category.allocated,
        );

        await database.runAsync(
          `INSERT OR IGNORE INTO monthly_category_budgets (
            monthly_budget_id,
            category_id,
            allocated_amount
          )
          SELECT id, ?, ?
          FROM monthly_budgets
          WHERE year > ?
             OR (year = ? AND month > ?);`,
          [
            newCategoryId,
            category.allocated,
            year,
            year,
            month,
          ],
        );
      }

      const updatedCategories = await getCategories(database);

      const updatedBudget = await getMonthlyBudget(
        database,
        year,
        month,
      );

      setCategories(updatedCategories);
      setCurrentBudget(updatedBudget);

      handleCloseModal();
    } catch (error) {
      console.error('Error saving category:', error);

      if (Platform.OS === 'web') {
        window.alert('No se pudieron guardar los cambios.');
      } else {
        Alert.alert(
          'Error',
          'No se pudieron guardar los cambios.',
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCategory() {
    if (!selectedCategory || isSaving) {
      return;
    }

    const category = selectedCategory;

    const confirmationMessage =
      `¿Querés eliminar "${category.name}" desde ${month}/${year}? ` +
      'No aparecerá en este mes ni en los siguientes. ' +
      'Los meses anteriores conservarán sus datos.';

    async function deleteCategory() {
      try {
        setIsSaving(true);

        const database = await getDatabase();

        await deleteCategoryFromMonth(
          database,
          category.id,
          year,
          month,
        );

        const updatedCategories = await getCategories(database);

        const updatedBudget = await getMonthlyBudget(
          database,
          year,
          month,
        );

        setCategories(updatedCategories);
        setCurrentBudget(updatedBudget);

        setModalVisible(false);
        setSelectedCategory(null);
      } catch (error) {
        console.error('Error deleting category:', error);

        let title = 'Error';
        let message = 'No se pudo eliminar la categoría.';

        if (
          error instanceof Error &&
          error.message === 'CATEGORY_HAS_TRANSACTIONS'
        ) {
          title = 'No se puede eliminar';
          message =
            'Esta categoría tiene gastos registrados en este mes o en meses posteriores. Primero tenés que reasignar esos gastos a otra categoría.';
        }

        if (Platform.OS === 'web') {
          window.alert(`${title}\n\n${message}`);
        } else {
          Alert.alert(title, message);
        }
      } finally {
        setIsSaving(false);
      }
    }

    if (Platform.OS === 'web') {
      if (window.confirm(confirmationMessage)) {
        await deleteCategory();
      }

      return;
    }

    Alert.alert(
      'Eliminar categoría',
      confirmationMessage,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void deleteCategory();
          },
        },
      ],
    );
  }

  function handleCloseModal() {
    if (isSaving) {
      return;
    }

    setModalVisible(false);
    setSelectedCategory(null);
  }

  if (isLoading && !currentBudget) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Cargando presupuesto...
        </Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Presupuesto</Text>

          <Text style={styles.subtitle}>
            Organizá y controlá tus gastos mensuales
          </Text>

          <Pressable
            style={styles.recurringButton}
            onPress={() => router.push('/recurring-expenses')}
          >
            <Text style={styles.recurringButtonText}>
              ↻ Gastos recurrentes
            </Text>
          </Pressable>
        </View>

        <MonthSelector
          year={year}
          month={month}
          onPrevious={() => changeMonth(-1)}
          onNext={() => changeMonth(1)}
        />

        <BudgetSummary
          totalBudget={totalBudget}
          spent={totalSpent}
          onPress={handleBudgetPress}
        />

        <View style={styles.unallocatedContainer}>
          <View>
            <Text style={styles.unallocatedLabel}>
              Dinero sin asignar
            </Text>

            <Text
              style={[
                styles.unallocatedAmount,
                unallocated < 0 && styles.negative,
              ]}
            >
              {formatAmount(unallocated)}
            </Text>
          </View>

          <Text style={styles.unallocatedDescription}>
            {unallocated < 0
              ? 'Superaste el presupuesto asignable'
              : 'Disponible para distribuir'}
          </Text>
        </View>

        <CategoryBudgetList
          categories={categoryList}
          onCategoryPress={handleCategoryPress}
        />

        <Pressable
          style={styles.addButton}
          onPress={handleNewCategory}
          disabled={isSaving}
        >
          <Text style={styles.addButtonText}>
            + Nueva categoría
          </Text>
        </Pressable>
      </ScrollView>

      <CategoryModal
        visible={modalVisible}
        category={selectedCategory}
        onClose={handleCloseModal}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />

      <MonthlyBudgetModal
        visible={monthlyBudgetModalVisible}
        amount={totalBudget}
        onClose={() => {
          if (!isSaving) {
            setMonthlyBudgetModalVisible(false);
          }
        }}
        onSave={handleSaveMonthlyBudget}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
    gap: 18,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },
  recurringButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  recurringButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  unallocatedContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 6,
  },
  unallocatedLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  unallocatedAmount: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '700',
  },
  unallocatedDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  negative: {
    color: COLORS.danger,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#151922',
    fontSize: 15,
    fontWeight: '700',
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
