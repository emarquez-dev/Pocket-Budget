
import type { SQLiteDatabase } from 'expo-sqlite';

export type Transaction = {
  id: number;
  monthlyBudgetId: number;
  categoryId: number;
  description: string;
  amount: number;
  occurredOn: string;
  createdAt: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
};

export type NewTransaction = {
  monthlyBudgetId: number;
  categoryId: number;
  description: string;
  amount: number;
  occurredOn: string;
};

type TransactionRow = {
  id: number;
  monthly_budget_id: number;
  category_id: number;
  description: string;
  amount: number;
  occurred_on: string;
  created_at: string;
  category_name: string;
  category_icon: string;
  category_color: string;
};

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    monthlyBudgetId: row.monthly_budget_id,
    categoryId: row.category_id,
    description: row.description,
    amount: row.amount,
    occurredOn: row.occurred_on,
    createdAt: row.created_at,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
  };
}

const TRANSACTION_SELECT = `
  SELECT
    t.id,
    t.monthly_budget_id,
    t.category_id,
    t.description,
    t.amount,
    t.occurred_on,
    t.created_at,
    c.name AS category_name,
    c.icon AS category_icon,
    c.color AS category_color
  FROM transactions t
  INNER JOIN categories c ON c.id = t.category_id
`;

export async function getTransactions(
  database: SQLiteDatabase,
  monthlyBudgetId: number,
): Promise<Transaction[]> {
  const rows = await database.getAllAsync<TransactionRow>(
    `
      ${TRANSACTION_SELECT}
      WHERE t.monthly_budget_id = ?
      ORDER BY t.occurred_on DESC, t.id DESC;
    `,
    [monthlyBudgetId],
  );

  return rows.map(mapTransaction);
}

export async function getTransactionById(
  database: SQLiteDatabase,
  id: number,
): Promise<Transaction | null> {
  const row = await database.getFirstAsync<TransactionRow>(
    `
      ${TRANSACTION_SELECT}
      WHERE t.id = ?;
    `,
    [id],
  );

  return row ? mapTransaction(row) : null;
}

export async function createTransaction(
  database: SQLiteDatabase,
  transaction: NewTransaction,
): Promise<number> {
  const result = await database.runAsync(
    `
      INSERT INTO transactions (
        monthly_budget_id,
        category_id,
        description,
        amount,
        occurred_on
      )
      VALUES (?, ?, ?, ?, ?);
    `,
    [
      transaction.monthlyBudgetId,
      transaction.categoryId,
      transaction.description.trim(),
      transaction.amount,
      transaction.occurredOn,
    ],
  );

  return result.lastInsertRowId;
}

export async function updateTransaction(
  database: SQLiteDatabase,
  id: number,
  transaction: NewTransaction,
): Promise<void> {
  const result = await database.runAsync(
    `
      UPDATE transactions
      SET
        monthly_budget_id = ?,
        category_id = ?,
        description = ?,
        amount = ?,
        occurred_on = ?
      WHERE id = ?;
    `,
    [
      transaction.monthlyBudgetId,
      transaction.categoryId,
      transaction.description.trim(),
      transaction.amount,
      transaction.occurredOn,
      id,
    ],
  );

  if (result.changes === 0) {
    throw new Error('Transaction not found.');
  }
}

export async function deleteTransaction(
  database: SQLiteDatabase,
  id: number,
): Promise<void> {
  const result = await database.runAsync(
    'DELETE FROM transactions WHERE id = ?;',
    [id],
  );

  if (result.changes === 0) {
    throw new Error('Transaction not found.');
  }
}
