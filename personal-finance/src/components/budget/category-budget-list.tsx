
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

export type BudgetCategory = {
  id: number;
  name: string;
  icon: string;
  color: string;
  allocated: number;
  spent: number;
};

type CategoryBudgetListProps = {
  categories: BudgetCategory[];
  onCategoryPress: (category: BudgetCategory) => void;
};

export default function CategoryBudgetList({
  categories,
  onCategoryPress,
}: CategoryBudgetListProps) {
  const formatAmount = (amount: number) =>
    `$${amount.toLocaleString('es-UY')}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Categorías</Text>

      {categories.map((category) => {
        const percentage =
          category.allocated > 0
            ? (category.spent / category.allocated) * 100
            : 0;

        const isOverBudget = category.spent > category.allocated;

        return (
          <Pressable
            key={category.id}
            onPress={() => onCategoryPress(category)}
            style={styles.category}
          >
            <View style={styles.row}>
              <View style={styles.categoryInfo}>
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: category.color + '22' },
                  ]}
                >
                  <Text style={styles.icon}>{category.icon}</Text>
                </View>

                <View style={styles.nameContainer}>
                  <Text style={styles.categoryName}>
                    {category.name}
                  </Text>
                  <Text style={styles.amounts}>
                    {formatAmount(category.spent)} de{' '}
                    {formatAmount(category.allocated)}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.percentage,
                  isOverBudget && styles.negative,
                ]}
              >
                {Math.round(percentage)}%
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: isOverBudget
                      ? COLORS.danger
                      : category.color,
                  },
                ]}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 18,
  },
  category: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  nameContainer: {
    marginLeft: 12,
  },
  categoryName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  amounts: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  percentage: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  negative: {
    color: COLORS.danger,
  },
  progressBackground: {
    height: 6,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 10,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
  },
});
