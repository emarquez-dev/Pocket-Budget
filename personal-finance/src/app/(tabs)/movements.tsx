
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';

import { COLORS } from '@/constants/theme';
import { getDatabase } from '@/database/database';
import { getMonthlyBudget } from '@/database/repositories/monthly-budget-repository';
import {
  getTransactions,
  Transaction,
} from '@/database/repositories/transaction-repository';

export default function MovementsScreen() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril',
    'Mayo', 'Junio', 'Julio', 'Agosto',
    'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  const formatAmount = (amount: number) =>
    `$${amount.toLocaleString('es-UY')}`;

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);

    try {
      const database = await getDatabase();
      const budget = await getMonthlyBudget(database, year, month);

      if (!budget) {
        setTransactions([]);
        return;
      }

      const result = await getTransactions(database, budget.id);
      setTransactions(result);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions]),
  );

  function changeMonth(direction: number) {
    const date = new Date(year, month - 1 + direction, 1);

    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
  }

  function handleTransactionPress(transaction: Transaction) {
    router.push({
      pathname: '/transactions/new',
      params: { id: String(transaction.id) },
    });
  }

  const totalSpent = transactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Movimientos</Text>
        <Text style={styles.subtitle}>
          Historial de tus gastos
        </Text>
      </View>

      <View style={styles.monthSelector}>
        <Pressable
          onPress={() => changeMonth(-1)}
          style={styles.arrowButton}
        >
          <Text style={styles.arrow}>‹</Text>
        </Pressable>

        <Text style={styles.monthText}>
          {monthNames[month - 1]} {year}
        </Text>

        <Pressable
          onPress={() => changeMonth(1)}
          style={styles.arrowButton}
        >
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total gastado</Text>
        <Text style={styles.summaryAmount}>
          {formatAmount(totalSpent)}
        </Text>
        <Text style={styles.summaryDescription}>
          {transactions.length} movimientos registrados
        </Text>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>
          Todos los movimientos
        </Text>
      </View>

      {isLoading ? (
        <Text style={styles.emptyText}>
          Cargando movimientos...
        </Text>
      ) : transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🧾</Text>
          <Text style={styles.emptyTitle}>
            Todavía no hay movimientos
          </Text>
          <Text style={styles.emptyText}>
            Cuando registres un gasto, aparecerá acá.
          </Text>
        </View>
      ) : (
        transactions.map((transaction) => (
          <Pressable
            key={transaction.id}
            style={styles.transaction}
            onPress={() => handleTransactionPress(transaction)}
          >
            <View
              style={[
                styles.categoryIcon,
                {
                  backgroundColor:
                    transaction.categoryColor + '22',
                },
              ]}
            >
              <Text style={styles.icon}>
                {transaction.categoryIcon}
              </Text>
            </View>

            <View style={styles.transactionInfo}>
              <Text style={styles.description}>
                {transaction.description}
              </Text>
              <Text style={styles.categoryName}>
                {transaction.categoryName} · {transaction.occurredOn}
              </Text>
            </View>

            <Text style={styles.amount}>
              -{formatAmount(transaction.amount)}
            </Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 5,
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 8,
    marginBottom: 20,
  },
  arrowButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    color: COLORS.primary,
    fontSize: 32,
  },
  monthText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  summary: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  summaryAmount: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '700',
    marginTop: 8,
  },
  summaryDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  listHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  transaction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 21,
  },
  transactionInfo: {
    flex: 1,
  },
  description: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryName: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  amount: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  emptyIcon: {
    fontSize: 35,
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 7,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
});
