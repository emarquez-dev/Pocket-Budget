
import type { SQLiteDatabase } from 'expo-sqlite';

export async function dismissRecurringExpenseOccurrence(
  database: SQLiteDatabase,
  occurrenceId: number,
): Promise<void> {
  const result = await database.runAsync(
    `UPDATE recurring_expense_occurrences
     SET status = 'dismissed'
     WHERE id = ?
       AND status = 'pending';`,
    [occurrenceId],
  );

  if (result.changes === 0) {
    throw new Error('OCCURRENCE_NOT_PENDING');
  }
}
