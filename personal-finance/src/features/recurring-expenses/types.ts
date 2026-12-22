
export type RecurringFrequency = 'monthly' | 'yearly';

export type RecurringExpense = {
  id: number;
  categoryId: number;
  description: string;
  amount: number;
  frequency: RecurringFrequency;
  dayOfMonth: number;
  monthOfYear: number | null;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
};

export type NewRecurringExpense = {
  categoryId: number;
  description: string;
  amount: number;
  frequency: RecurringFrequency;
  dayOfMonth: number;
  monthOfYear?: number | null;
  startDate: string;
  endDate?: string | null;
};

export type RecurringExpenseOccurrence = {
  id: number;
  recurringExpenseId: number | null;
  categoryId: number;
  description: string;
  amount: number;
  scheduledFor: string;
  status: 'pending' | 'confirmed' | 'dismissed';
  transactionId: number | null;
};

export type PendingRecurringExpense = RecurringExpenseOccurrence;
