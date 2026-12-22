
import { View, Text, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

interface Transaction {
  id: number;
  description: string;
  category: string;
  categoryIcon: string;
  categoryColor: string;
  amount: number;
  date: string;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export default function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  const formatAmount = (amount: number) =>
    `$ ${amount.toLocaleString('es-UY')}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Últimos movimientos</Text>

      {transactions.length === 0 ? (
        <Text style={styles.emptyText}>
          Todavía no hay movimientos registrados.
        </Text>
      ) : (
        transactions.map((transaction) => (
          <View key={transaction.id} style={styles.transaction}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: transaction.categoryColor },
              ]}
            >
              <Text style={styles.icon}>
                {transaction.categoryIcon}
              </Text>
            </View>

            <View style={styles.info}>
              <Text style={styles.description}>
                {transaction.description}
              </Text>

              <Text style={styles.date}>
                {transaction.category} · {transaction.date}
              </Text>
            </View>

            <Text style={styles.amount}>
              - {formatAmount(transaction.amount)}
            </Text>
          </View>
        ))
      )}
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
  transaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 18,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  description: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  amount: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
});
