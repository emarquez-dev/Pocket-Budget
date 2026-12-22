import { View, Text, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

interface CategoryBudgetItem {
  id: number;
  name: string;
  allocated: number;
  spent: number;
}

interface CategoryBudgetProps {
  categories: CategoryBudgetItem[];
}

export default function CategoryBudget({
  categories,
}: CategoryBudgetProps) {
  const formatAmount = (amount: number) =>
    `$ ${amount.toLocaleString('es-UY')}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Presupuesto por categoría</Text>

      {categories.map((category) => {
        const percentage = category.allocated > 0
          ? (category.spent / category.allocated) * 100
          : 0;

        const exceeded = category.spent > category.allocated;

        return (
          <View key={category.id} style={styles.category}>
            <View style={styles.header}>
              <Text style={styles.name}>
                {category.name}
              </Text>

              <Text
                style={[
                  styles.percentage,
                  exceeded && styles.exceeded,
                ]}
              >
                {percentage.toFixed(0)}%
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: exceeded
                      ? COLORS.danger
                      : COLORS.primary,
                  },
                ]}
              />
            </View>

            <Text style={styles.details}>
              Gastado: {formatAmount(category.spent)}
              {' / '}
              Asignado: {formatAmount(category.allocated)}
            </Text>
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
    gap: 18,
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '600',
  },
  category: {
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    color: COLORS.text,
    fontSize: 14,
  },
  percentage: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  exceeded: {
    color: COLORS.danger,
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
  details: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});