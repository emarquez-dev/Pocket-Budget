
import type { SQLiteDatabase } from 'expo-sqlite';

export async function seedDatabase(
  database: SQLiteDatabase,
): Promise<void> {
  const result = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM categories;',
  );

  // Si ya existen categorías, no volvemos a cargar los datos.
  if (result && result.count > 0) {
    return;
  }

  await database.withTransactionAsync(async () => {
    const categories = [
      {
        name: 'Alimentación',
        icon: '🛒',
        color: '#3985D6',
      },
      {
        name: 'Transporte',
        icon: '🏍️',
        color: '#D99A36',
      },
      {
        name: 'Ocio',
        icon: '🎮',
        color: '#9670D8',
      },
      {
        name: 'Otros',
        icon: '📦',
        color: '#758397',
      },
    ];

    const categoryIds: number[] = [];

    for (const category of categories) {
      const inserted = await database.runAsync(
        `INSERT INTO categories (
          name,
          icon,
          color,
          is_active
        ) VALUES (?, ?, ?, 1);`,
        [category.name, category.icon, category.color],
      );

      categoryIds.push(inserted.lastInsertRowId);
    }

    const budget = await database.runAsync(
      `INSERT INTO monthly_budgets (
        year,
        month,
        total_amount
      ) VALUES (?, ?, ?);`,
      [2026, 12, 25000],
    );

    const allocations = [10000, 6000, 4000, 5000];

    for (let i = 0; i < categoryIds.length; i++) {
      await database.runAsync(
        `INSERT INTO monthly_category_budgets (
          monthly_budget_id,
          category_id,
          allocated_amount
        ) VALUES (?, ?, ?);`,
        [budget.lastInsertRowId, categoryIds[i], allocations[i]],
      );
    }
  });
}
