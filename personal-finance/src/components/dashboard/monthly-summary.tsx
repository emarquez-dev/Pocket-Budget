import { View, Text, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

interface MonthlySummaryProps {
  month: string;
  budget: number;
  spent: number;
}

export default function MonthlySummary({
  month,
  budget,
  spent,
}: MonthlySummaryProps) {
  const available = budget - spent;

  const percentage = budget > 0
    ? (spent / budget) * 100
    : 0;

  const formatAmount = (amount: number) =>
    `$ ${amount.toLocaleString('es-UY')}`;

  return (
    <View style={styles.container}>
      <Text style={styles.month}>{month}</Text>

      <Text style={styles.label}>DINERO DISPONIBLE</Text>

      <Text
        style={[
          styles.available,
          available < 0 && styles.negative,
        ]}
      >
        {formatAmount(available)}
      </Text>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min(percentage, 100)}%` },
          ]}
        />
      </View>

      <View style={styles.details}>
        <View>
          <Text style={styles.detailLabel}>Presupuesto</Text>
          <Text style={styles.detailAmount}>
            {formatAmount(budget)}
          </Text>
        </View>

        <View>
          <Text style={styles.detailLabel}>Gastado</Text>
          <Text style={styles.detailAmount}>
            {formatAmount(spent)}
          </Text>
        </View>

        <View>
          <Text style={styles.detailLabel}>Consumido</Text>
          <Text style={styles.detailAmount}>
            {percentage.toFixed(1)}%
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  month: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  available: {
    color: COLORS.primary,
    fontSize: 32,
    fontWeight: '700',
  },
  negative: {
    color: COLORS.danger,
  },
  progressBackground: {
    height: 9,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 4,
  },
  detailAmount: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
});