
import type { SQLiteDatabase } from 'expo-sqlite';

import type { RecurringExpense } from './types';

import { getRecurringExpenses } from '@/database/repositories/recurring-expense-repository';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getScheduledDate(
  year: number,
  month: number,
  day: number,
): string {
  const lastDay = new Date(year, month, 0).getDate();

  return formatDate(
    new Date(year, month - 1, Math.min(day, lastDay)),
  );
}

function getOccurrences(
  expense: RecurringExpense,
  today: string,
): string[] {
  const occurrences: string[] = [];

  const start = new Date(`${expense.startDate}T12:00:00`);
  const end = expense.endDate
    ? new Date(`${expense.endDate}T12:00:00`)
    : null;

  const current = new Date(
    start.getFullYear(),
    start.getMonth(),
    1,
  );

  const todayDate = new Date(`${today}T12:00:00`);

  while (current <= todayDate) {
    const year = current.getFullYear();
    const month = current.getMonth() + 1;

    const matchesFrequency =
      expense.frequency === 'monthly' ||
      month === expense.monthOfYear;

    if (matchesFrequency) {
      const scheduledDate = getScheduledDate(
        year,
        month,
        expense.dayOfMonth,
      );

      if (
        scheduledDate >= expense.startDate &&
        scheduledDate <= today &&
        (!end || scheduledDate <= expense.endDate!)
      ) {
        occurrences.push(scheduledDate);
      }
    }

    current.setMonth(current.getMonth() + 1);
  }

  return occurrences;
}

export async function generateRecurringExpenseOccurrences(
  database: SQLiteDatabase,
  today: string = formatDate(new Date()),
): Promise<void> {
  const expenses = await getRecurringExpenses(database);

  await database.withTransactionAsync(async () => {
    for (const expense of expenses) {
      if (!expense.isActive) {
        continue;
      }

      const dates = getOccurrences(expense, today);

      for (const scheduledDate of dates) {
        await database.runAsync(
          `INSERT OR IGNORE INTO recurring_expense_occurrences (
            recurring_expense_id,
            category_id,
            description,
            amount,
            scheduled_for
          )
          VALUES (?, ?, ?, ?, ?);`,
          [
            expense.id,
            expense.categoryId,
            expense.description,
            expense.amount,
            scheduledDate,
          ],
        );
      }
    }
  });
}
