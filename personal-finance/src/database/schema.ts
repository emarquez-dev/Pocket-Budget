
import type { SQLiteDatabase } from 'expo-sqlite';

export async function initializeDatabase(
  database: SQLiteDatabase,
): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_year INTEGER,
      created_month INTEGER,
      deleted_year INTEGER,
      deleted_month INTEGER
    );

    CREATE TABLE IF NOT EXISTS monthly_budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      month INTEGER NOT NULL,
      total_amount INTEGER NOT NULL DEFAULT 0,

      UNIQUE(year, month),

      CHECK(month >= 1 AND month <= 12),
      CHECK(total_amount >= 0)
    );

    CREATE TABLE IF NOT EXISTS monthly_category_budgets (
      monthly_budget_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      allocated_amount INTEGER NOT NULL DEFAULT 0,

      PRIMARY KEY (monthly_budget_id, category_id),

      FOREIGN KEY (monthly_budget_id)
        REFERENCES monthly_budgets(id)
        ON DELETE CASCADE,

      FOREIGN KEY (category_id)
        REFERENCES categories(id),

      CHECK(allocated_amount >= 0)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      monthly_budget_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      amount INTEGER NOT NULL,
      occurred_on TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (monthly_budget_id, category_id)
        REFERENCES monthly_category_budgets(
          monthly_budget_id,
          category_id
        )
        ON DELETE CASCADE,

      CHECK(amount > 0),
      CHECK(length(trim(description)) > 0)
    );

    CREATE TABLE IF NOT EXISTS recurring_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      amount INTEGER NOT NULL,
      frequency TEXT NOT NULL,
      day_of_month INTEGER NOT NULL,
      month_of_year INTEGER,
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (category_id)
        REFERENCES categories(id),

      CHECK(amount > 0),
      CHECK(length(trim(description)) > 0),
      CHECK(frequency IN ('monthly', 'yearly')),
      CHECK(day_of_month >= 1 AND day_of_month <= 31),
      CHECK(
        (frequency = 'monthly' AND month_of_year IS NULL)
        OR
        (frequency = 'yearly' AND month_of_year BETWEEN 1 AND 12)
      ),
      CHECK(end_date IS NULL OR end_date >= start_date)
    );

    CREATE TABLE IF NOT EXISTS recurring_expense_occurrences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recurring_expense_id INTEGER,
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      amount INTEGER NOT NULL,
      scheduled_for TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      transaction_id INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (recurring_expense_id)
        REFERENCES recurring_expenses(id)
        ON DELETE SET NULL,

      FOREIGN KEY (category_id)
        REFERENCES categories(id),

      FOREIGN KEY (transaction_id)
        REFERENCES transactions(id)
        ON DELETE SET NULL,

      UNIQUE(recurring_expense_id, scheduled_for),

      CHECK(amount > 0),
      CHECK(length(trim(description)) > 0),
      CHECK(status IN ('pending', 'confirmed', 'dismissed'))
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_month
      ON transactions(monthly_budget_id);

    CREATE INDEX IF NOT EXISTS idx_transactions_category
      ON transactions(monthly_budget_id, category_id);

    CREATE INDEX IF NOT EXISTS idx_transactions_date
      ON transactions(occurred_on);

    CREATE INDEX IF NOT EXISTS idx_recurring_expenses_active
      ON recurring_expenses(is_active);

    CREATE INDEX IF NOT EXISTS idx_recurring_occurrences_date
      ON recurring_expense_occurrences(scheduled_for);

    CREATE INDEX IF NOT EXISTS idx_recurring_occurrences_status
      ON recurring_expense_occurrences(status);
  `);

  // Migración para bases de datos que ya tenían la tabla categories.
  const columns = await database.getAllAsync<{ name: string }>(
    'PRAGMA table_info(categories);',
  );

  const columnNames = columns.map((column) => column.name);

  if (!columnNames.includes('deleted_year')) {
    await database.execAsync(`
      ALTER TABLE categories
      ADD COLUMN deleted_year INTEGER;
    `);
  }

  if (!columnNames.includes('deleted_month')) {
    await database.execAsync(`
      ALTER TABLE categories
      ADD COLUMN deleted_month INTEGER;
    `);
  }
}
