
import type { SQLiteDatabase } from 'expo-sqlite';

import type { MonthlyBudget } from '@/features/budget/types';

export type SavedMonthlyBudget = MonthlyBudget & {
  id: number;
  totalAmount: number;
};

type MonthlyBudgetRow = {
  id: number;
  year: number;
  month: number;
  total_amount: number;
};

type MonthlyCategoryBudgetRow = {
  category_id: number;
  allocated_amount: number;
  spent: number;
};

export async function getMonthlyBudget(
  database: SQLiteDatabase,
  year: number,
  month: number,
): Promise<SavedMonthlyBudget | null> {
  const budget = await database.getFirstAsync<MonthlyBudgetRow>(
    `SELECT id, year, month, total_amount
     FROM monthly_budgets
     WHERE year = ? AND month = ?;`,
    [year, month],
  );

  if (!budget) {
    return null;
  }

  const categoryRows =
    await database.getAllAsync<MonthlyCategoryBudgetRow>(
      `SELECT
         mcb.category_id,
         mcb.allocated_amount,
         COALESCE(SUM(t.amount), 0) AS spent
       FROM monthly_category_budgets mcb
       LEFT JOIN transactions t
         ON t.monthly_budget_id = mcb.monthly_budget_id
         AND t.category_id = mcb.category_id
       WHERE mcb.monthly_budget_id = ?
       GROUP BY
         mcb.category_id,
         mcb.allocated_amount;`,
      [budget.id],
    );

  return {
    id: budget.id,
    year: budget.year,
    month: budget.month,
    totalAmount: budget.total_amount,
    categories: categoryRows.map((row) => ({
      categoryId: row.category_id,
      allocated: row.allocated_amount,
      spent: row.spent,
    })),
  };
}

export async function createMonthlyBudget(
  database: SQLiteDatabase,
  year: number,
  month: number,
  totalAmount: number,
): Promise<number> {
  const result = await database.runAsync(
    `INSERT INTO monthly_budgets (
      year,
      month,
      total_amount
    ) VALUES (?, ?, ?);`,
    [year, month, totalAmount],
  );

  return result.lastInsertRowId;
}

export async function updateMonthlyBudgetTotal(
  database: SQLiteDatabase,
  budgetId: number,
  totalAmount: number,
): Promise<void> {
  const result = await database.runAsync(
    `UPDATE monthly_budgets
     SET total_amount = ?
     WHERE id = ?;`,
    [totalAmount, budgetId],
  );

  if (result.changes === 0) {
    throw new Error('Monthly budget not found.');
  }
}

export async function setCategoryAllocation(
  database: SQLiteDatabase,
  budgetId: number,
  categoryId: number,
  allocatedAmount: number,
): Promise<void> {
  await database.runAsync(
    `INSERT INTO monthly_category_budgets (
      monthly_budget_id,
      category_id,
      allocated_amount
    ) VALUES (?, ?, ?)
    ON CONFLICT(monthly_budget_id, category_id)
    DO UPDATE SET allocated_amount = excluded.allocated_amount;`,
    [budgetId, categoryId, allocatedAmount],
  );
}
