export type Category = {
  id: number;
  name: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdYear?: number;
  createdMonth?: number;
  deletedYear?: number;
  deletedMonth?: number;
};

export type MonthlyCategoryBudget = {
  categoryId: number;
  allocated: number;
  spent: number;
};

export type MonthlyBudget = {
  year: number;
  month: number;
  categories: MonthlyCategoryBudget[];
};