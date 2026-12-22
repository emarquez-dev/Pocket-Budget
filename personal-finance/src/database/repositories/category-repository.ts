import type { SQLiteDatabase } from 'expo-sqlite';

import type { Category } from '@/features/budget/types';

type CategoryRow = {
  id: number;
  name: string;
  icon: string;
  color: string;
  is_active: number;
  created_year: number | null;
  created_month: number | null;
  deleted_year: number | null;
  deleted_month: number | null;
};

type NewCategory = Omit<Category, 'id' | 'isActive'>;

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    isActive: row.is_active === 1,
    createdYear: row.created_year ?? undefined,
    createdMonth: row.created_month ?? undefined,
    deletedYear: row.deleted_year ?? undefined,
    deletedMonth: row.deleted_month ?? undefined,
  };
}

export async function getCategories(
  database: SQLiteDatabase,
): Promise<Category[]> {
  const rows = await database.getAllAsync<CategoryRow>(
    'SELECT * FROM categories ORDER BY id ASC;',
  );

  return rows.map(mapCategory);
}

export async function createCategory(
  database: SQLiteDatabase,
  category: NewCategory,
): Promise<number> {
  const result = await database.runAsync(
    `INSERT INTO categories (
      name,
      icon,
      color,
      is_active,
      created_year,
      created_month
    ) VALUES (?, ?, ?, 1, ?, ?);`,
    [
      category.name,
      category.icon,
      category.color,
      category.createdYear ?? null,
      category.createdMonth ?? null,
    ],
  );

  return result.lastInsertRowId;
}

export async function updateCategory(
  database: SQLiteDatabase,
  category: Pick<Category, 'id' | 'name' | 'icon' | 'color'>,
): Promise<void> {
  const result = await database.runAsync(
    `UPDATE categories
     SET name = ?, icon = ?, color = ?
     WHERE id = ?;`,
    [
      category.name,
      category.icon,
      category.color,
      category.id,
    ],
  );

  if (result.changes === 0) {
    throw new Error('Category not found.');
  }
}

export async function deactivateCategory(
  database: SQLiteDatabase,
  categoryId: number,
): Promise<void> {
  const result = await database.runAsync(
    `UPDATE categories
     SET is_active = 0
     WHERE id = ?;`,
    [categoryId],
  );

  if (result.changes === 0) {
    throw new Error('Category not found.');
  }
}

export async function deleteCategoryFromMonth(
  database: SQLiteDatabase,
  categoryId: number,
  year: number,
  month: number,
): Promise<void> {
  await database.withTransactionAsync(async () => {
    // Comprobar que la categoría exista.
    const category = await database.getFirstAsync<{ id: number }>(
      `SELECT id
       FROM categories
       WHERE id = ?;`,
      [categoryId],
    );

    if (!category) {
      throw new Error('CATEGORY_NOT_FOUND');
    }

    // Comprobar si hay movimientos desde el mes seleccionado
    // en adelante. No queremos borrarlos accidentalmente.
    const transactions = await database.getFirstAsync<{
      count: number;
    }>(
      `SELECT COUNT(*) AS count
       FROM transactions t
       INNER JOIN monthly_budgets mb
         ON mb.id = t.monthly_budget_id
       WHERE t.category_id = ?
         AND (
           mb.year > ?
           OR (mb.year = ? AND mb.month >= ?)
         );`,
      [categoryId, year, year, month],
    );

    if ((transactions?.count ?? 0) > 0) {
      throw new Error('CATEGORY_HAS_TRANSACTIONS');
    }

    // Eliminar asignaciones del mes seleccionado y posteriores.
    // Los meses anteriores quedan intactos.
    await database.runAsync(
      `DELETE FROM monthly_category_budgets
       WHERE category_id = ?
         AND monthly_budget_id IN (
           SELECT id
           FROM monthly_budgets
           WHERE year > ?
              OR (year = ? AND month >= ?)
         );`,
      [categoryId, year, year, month],
    );

    // Registrar desde qué mes deja de estar disponible.
    await database.runAsync(
      `UPDATE categories
       SET deleted_year = ?,
           deleted_month = ?
       WHERE id = ?;`,
      [year, month, categoryId],
    );
  });
}