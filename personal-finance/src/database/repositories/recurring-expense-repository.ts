
import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  NewRecurringExpense,
  RecurringExpense,
  RecurringExpenseOccurrence,
} from '@/features/recurring-expenses/types';

type RecurringExpenseRow = {
  id: number;
  category_id: number;
  description: string;
  amount: number;
  frequency: 'monthly' | 'yearly';
  day_of_month: number;
  month_of_year: number | null;
  start_date: string;
  end_date: string | null;
  is_active: number;
};

type RecurringExpenseOccurrenceRow = {
  id: number;
  recurring_expense_id: number | null;
  category_id: number;
  description: string;
  amount: number;
  scheduled_for: string;
  status: 'pending' | 'confirmed' | 'dismissed';
  transaction_id: number | null;
};

function mapRecurringExpense(
  row: RecurringExpenseRow,
): RecurringExpense {
  return {
    id: row.id,
    categoryId: row.category_id,
    description: row.description,
    amount: row.amount,
    frequency: row.frequency,
    dayOfMonth: row.day_of_month,
    monthOfYear: row.month_of_year,
    startDate: row.start_date,
    endDate: row.end_date,
    isActive: row.is_active === 1,
  };
}

function mapOccurrence(
  row: RecurringExpenseOccurrenceRow,
): RecurringExpenseOccurrence {
  return {
    id: row.id,
    recurringExpenseId: row.recurring_expense_id,
    categoryId: row.category_id,
    description: row.description,
    amount: row.amount,
    scheduledFor: row.scheduled_for,
    status: row.status,
    transactionId: row.transaction_id,
  };
}

function validateRecurringExpense(
  expense: NewRecurringExpense,
): void {
  if (!expense.description.trim()) {
    throw new Error('La descripción no puede estar vacía.');
  }

  if (
    !Number.isSafeInteger(expense.amount) ||
    expense.amount <= 0
  ) {
    throw new Error('El importe debe ser un entero positivo.');
  }

  if (
    !Number.isInteger(expense.dayOfMonth) ||
    expense.dayOfMonth < 1 ||
    expense.dayOfMonth > 31
  ) {
    throw new Error('El día debe estar entre 1 y 31.');
  }

  if (expense.frequency === 'yearly') {
    if (
      !Number.isInteger(expense.monthOfYear) ||
      expense.monthOfYear! < 1 ||
      expense.monthOfYear! > 12
    ) {
      throw new Error('El mes debe estar entre 1 y 12.');
    }
  }

  if (
    expense.frequency === 'monthly' &&
    expense.monthOfYear != null
  ) {
    throw new Error(
      'Los gastos mensuales no deben tener un mes específico.',
    );
  }

  if (
    expense.endDate &&
    expense.endDate < expense.startDate
  ) {
    throw new Error(
      'La fecha de finalización no puede ser anterior a la fecha de inicio.',
    );
  }
}

export async function getRecurringExpenses(
  database: SQLiteDatabase,
): Promise<RecurringExpense[]> {
  const rows = await database.getAllAsync<RecurringExpenseRow>(
    `SELECT *
     FROM recurring_expenses
     ORDER BY is_active DESC, description COLLATE NOCASE ASC;`,
  );

  return rows.map(mapRecurringExpense);
}

export async function getRecurringExpenseById(
  database: SQLiteDatabase,
  id: number,
): Promise<RecurringExpense | null> {
  const row = await database.getFirstAsync<RecurringExpenseRow>(
    `SELECT *
     FROM recurring_expenses
     WHERE id = ?;`,
    [id],
  );

  return row ? mapRecurringExpense(row) : null;
}

export async function createRecurringExpense(
  database: SQLiteDatabase,
  expense: NewRecurringExpense,
): Promise<number> {
  validateRecurringExpense(expense);

  const result = await database.runAsync(
    `INSERT INTO recurring_expenses (
      category_id,
      description,
      amount,
      frequency,
      day_of_month,
      month_of_year,
      start_date,
      end_date
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      expense.categoryId,
      expense.description.trim(),
      expense.amount,
      expense.frequency,
      expense.dayOfMonth,
      expense.frequency === 'yearly'
        ? expense.monthOfYear!
        : null,
      expense.startDate,
      expense.endDate ?? null,
    ],
  );

  return result.lastInsertRowId;
}

export async function updateRecurringExpense(
  database: SQLiteDatabase,
  id: number,
  expense: NewRecurringExpense,
): Promise<void> {
  validateRecurringExpense(expense);

  const result = await database.runAsync(
    `UPDATE recurring_expenses
     SET
       category_id = ?,
       description = ?,
       amount = ?,
       frequency = ?,
       day_of_month = ?,
       month_of_year = ?,
       start_date = ?,
       end_date = ?
     WHERE id = ?;`,
    [
      expense.categoryId,
      expense.description.trim(),
      expense.amount,
      expense.frequency,
      expense.dayOfMonth,
      expense.frequency === 'yearly'
        ? expense.monthOfYear!
        : null,
      expense.startDate,
      expense.endDate ?? null,
      id,
    ],
  );

  if (result.changes === 0) {
    throw new Error('Recurring expense not found.');
  }
}

export async function setRecurringExpenseActive(
  database: SQLiteDatabase,
  id: number,
  isActive: boolean,
): Promise<void> {
  const result = await database.runAsync(
    `UPDATE recurring_expenses
     SET is_active = ?
     WHERE id = ?;`,
    [isActive ? 1 : 0, id],
  );

  if (result.changes === 0) {
    throw new Error('Recurring expense not found.');
  }
}

export async function deleteRecurringExpense(
  database: SQLiteDatabase,
  id: number,
): Promise<void> {
  const result = await database.runAsync(
    `DELETE FROM recurring_expenses
     WHERE id = ?;`,
    [id],
  );

  if (result.changes === 0) {
    throw new Error('Recurring expense not found.');
  }
}

export async function getPendingRecurringExpenses(
  database: SQLiteDatabase,
  year: number,
  month: number,
): Promise<RecurringExpenseOccurrence[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;

  const nextMonth = new Date(year, month, 1);
  const endDate = [
    nextMonth.getFullYear(),
    String(nextMonth.getMonth() + 1).padStart(2, '0'),
    '01',
  ].join('-');

  const rows =
    await database.getAllAsync<RecurringExpenseOccurrenceRow>(
      `SELECT *
       FROM recurring_expense_occurrences
       WHERE status = 'pending'
         AND scheduled_for >= ?
         AND scheduled_for < ?
       ORDER BY scheduled_for ASC, id ASC;`,
      [startDate, endDate],
    );

  return rows.map(mapOccurrence);
}

export async function getAllPendingRecurringExpenses(
  database: SQLiteDatabase,
): Promise<RecurringExpenseOccurrence[]> {
  const rows =
    await database.getAllAsync<RecurringExpenseOccurrenceRow>(
      `SELECT *
       FROM recurring_expense_occurrences
       WHERE status = 'pending'
       ORDER BY scheduled_for ASC, id ASC;`,
    );

  return rows.map(mapOccurrence);
}
