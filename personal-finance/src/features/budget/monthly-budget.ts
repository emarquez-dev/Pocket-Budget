import {
  Category,
  MonthlyBudget,
} from './types';

export function createMonthlyBudget(
  year: number,
  month: number,
  previousBudget: MonthlyBudget | null,
  categories: Category[],
): MonthlyBudget {
  const monthlyCategories = categories
    .filter((category) => {
      if (!category.isActive) {
        return false;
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

        const budgetDate = new Date(year, month - 1, 1);

        return categoryDate <= budgetDate;
      }

      return true;
    })
    .map((category) => {
      const previousCategory = previousBudget?.categories.find(
        (item) => item.categoryId === category.id,
      );

      return {
        categoryId: category.id,
        allocated: previousCategory?.allocated ?? 0,
        spent: 0,
      };
    });

  return {
    year,
    month,
    categories: monthlyCategories,
  };
}