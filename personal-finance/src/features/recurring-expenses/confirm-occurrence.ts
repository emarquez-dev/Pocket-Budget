
import type { SQLiteDatabase } from 'expo-sqlite';

import { createTransaction } from '@/database/repositories/transaction-repository';
import { getMonthlyBudget } from '@/database/repositories/monthly-budget-repository';
import { getCategories } from '@/database/repositories/category-repository';

import { ensureMonthlyBudget } from '@/features/budget/ensure-monthly-budget';

type PendingOccurrenceRow = {
  id: number;
  category_id: number;
  description: string;
  amount: number;
  scheduled_for: string;
  status: 'pending' | 'confirmed' | 'dismissed';
};

export async function confirmRecurringExpenseOccurrence(
  database: SQLiteDatabase,
  occurrenceId: number,
): Promise<number> {
  // Obtener el gasto pendiente.
  const occurrence =
    await database.getFirstAsync<PendingOccurrenceRow>(
      `SELECT
         id,
         category_id,
         description,
         amount,
         scheduled_for,
         status
       FROM recurring_expense_occurrences
       WHERE id = ?;`,
      [occurrenceId],
    );

  if (!occurrence) {
    throw new Error('OCCURRENCE_NOT_FOUND');
  }

  if (occurrence.status !== 'pending') {
    throw new Error('OCCURRENCE_NOT_PENDING');
  }

  // Obtener el año y mes al que corresponde el gasto.
  const [year, month] = occurrence.scheduled_for
    .split('-')
    .map(Number);

  // Asegurar que exista el presupuesto de ese período.
  const categories = await getCategories(database);

  const monthlyBudget = await ensureMonthlyBudget(
    database,
    year,
    month,
    categories,
  );

  // Comprobar que la categoría siga disponible en ese mes.
  const categoryAllocation =
    await database.getFirstAsync<{ category_id: number }>(
      `SELECT category_id
       FROM monthly_category_budgets
       WHERE monthly_budget_id = ?
         AND category_id = ?;`,
      [monthlyBudget.id, occurrence.category_id],
    );

  if (!categoryAllocation) {
    throw new Error('CATEGORY_NOT_AVAILABLE');
  }

  let transactionId = 0;

  // Crear el movimiento y confirmar el pendiente
  // dentro de una misma transacción.
  await database.withTransactionAsync(async () => {
    const currentOccurrence =
      await database.getFirstAsync<PendingOccurrenceRow>(
        `SELECT
           id,
           category_id,
           description,
           amount,
           scheduled_for,
           status
         FROM recurring_expense_occurrences
         WHERE id = ?;`,
        [occurrenceId],
      );

    if (!currentOccurrence) {
      throw new Error('OCCURRENCE_NOT_FOUND');
    }

    if (currentOccurrence.status !== 'pending') {
      throw new Error('OCCURRENCE_NOT_PENDING');
    }

    transactionId = await createTransaction(database, {
      monthlyBudgetId: monthlyBudget.id,
      categoryId: currentOccurrence.category_id,
      description: currentOccurrence.description,
      amount: currentOccurrence.amount,
      occurredOn: currentOccurrence.scheduled_for,
    });

    const result = await database.runAsync(
      `UPDATE recurring_expense_occurrences
       SET
         status = 'confirmed',
         transaction_id = ?
       WHERE id = ?
         AND status = 'pending';`,
      [transactionId, occurrenceId],
    );

    if (result.changes === 0) {
      throw new Error('OCCURRENCE_NOT_PENDING');
    }
  });

  return transactionId;
}
