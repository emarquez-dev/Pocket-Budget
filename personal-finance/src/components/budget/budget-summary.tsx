
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { COLORS } from '@/constants/theme';

type BudgetSummaryProps = {
  totalBudget: number;
  spent: number;
  onPress: () => void;
};

export default function BudgetSummary({
  totalBudget,
  spent,
  onPress,
}: BudgetSummaryProps) {
  const available = totalBudget - spent;

  const formatAmount = (amount: number) =>
    `$${amount.toLocaleString('es-UY')}`;

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.label}>
          Presupuesto mensual
        </Text>

        <Text style={styles.editLabel}>
          Editar
        </Text>
      </View>

      <Text style={styles.total}>
        {formatAmount(totalBudget)}
      </Text>

      <View style={styles.details}>
        <View>
          <Text style={styles.detailLabel}>Gastado</Text>

          <Text style={styles.spent}>
            {formatAmount(spent)}
          </Text>
        </View>

        <View>
          <Text style={styles.detailLabel}>Disponible</Text>

          <Text
            style={[
              styles.available,
              available < 0 && styles.negative,
            ]}
          >
            {formatAmount(available)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  editLabel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  total: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '700',
    marginTop: 6,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 22,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 5,
  },
  spent: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '600',
  },
  available: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '600',
  },
  negative: {
    color: COLORS.danger,
  },
});
