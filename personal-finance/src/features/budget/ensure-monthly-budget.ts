import type { SQLiteDatabase } from 'expo-sqlite';

import type { Category } from '@/features/budget/types';
import type { SavedMonthlyBudget } from '@/database/repositories/monthly-budget-repository';

import {
  getMonthlyBudget,
  createMonthlyBudget,
  setCategoryAllocation,
} from '@/database/repositories/monthly-budget-repository';

export async function ensureMonthlyBudget(
  database: SQLiteDatabase,
  year: number,
  month: number,
  categories: Category[],
): Promise<SavedMonthlyBudget> {
  const existingBudget = await getMonthlyBudget(
    database,
    year,
    month,
  );

  if (existingBudget) {
    return existingBudget;
  }

  const previousDate = new Date(year, month - 2, 1);

  const previousBudget = await getMonthlyBudget(
    database,
    previousDate.getFullYear(),
    previousDate.getMonth() + 1,
  );

  const totalAmount = previousBudget?.totalAmount ?? 0;

  let newBudgetId = 0;

  await database.withTransactionAsync(async () => {
    newBudgetId = await createMonthlyBudget(
      database,
      year,
      month,
      totalAmount,
    );

    const budgetDate = new Date(year, month - 1, 1);

    for (const category of categories) {
      if (!category.isActive) {
        continue;
      }

      if (
        category.createdYear !== undefined &&
        category.createdMonth !== undefined
      ) {
        const categoryDate = new Date(
          category.createdYear,
          category.createdMonth - 1,
          1,
        );

        if (categoryDate > budgetDate) {
          continue;
        }
      }

      // No incorporar categorías eliminadas en este mes o antes.
      if (
        category.deletedYear !== undefined &&
        category.deletedMonth !== undefined
      ) {
        const deletedDate = new Date(
          category.deletedYear,
          category.deletedMonth - 1,
          1,
        );

        if (deletedDate <= budgetDate) {
          continue;
        }
      }

      const previousCategory =
        previousBudget?.categories.find(
          (item) => item.categoryId === category.id,
        );

      await setCategoryAllocation(
        database,
        newBudgetId,
        category.id,
        previousCategory?.allocated ?? 0,
      );
    }
  });

  const newBudget = await getMonthlyBudget(
    database,
    year,
    month,
  );

  if (!newBudget) {
    throw new Error('No se pudo crear el presupuesto mensual.');
  }

  return newBudget;
}