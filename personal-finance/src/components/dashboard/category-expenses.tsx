import { View, Text, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

interface CategoryExpense {
  id: number;
  name: string;
  amount: number;
  color: string;
}

interface CategoryExpensesProps {
  expenses: CategoryExpense[];
}

export default function CategoryExpenses({
  expenses,
}: CategoryExpensesProps) {
  const total = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const formatAmount = (amount: number) =>
    `$ ${amount.toLocaleString('es-UY')}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gastos por categoría</Text>

      <Text style={styles.total}>
        {formatAmount(total)}
      </Text>

      {expenses.map((expense) => {
        const percentage = total > 0
          ? (expense.amount / total) * 100
          : 0;

        return (
          <View key={expense.id} style={styles.category}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryName}>
                {expense.name}
              </Text>

              <Text style={styles.amount}>
                {formatAmount(expense.amount)}
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${percentage}%`,
                    backgroundColor: expense.color,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '600',
  },
  total: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  category: {
    gap: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    color: COLORS.text,
    fontSize: 14,
  },
  amount: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  progressBackground: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
  },
});