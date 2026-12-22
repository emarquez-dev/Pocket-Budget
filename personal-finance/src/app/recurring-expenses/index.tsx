
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { COLORS } from '@/constants/theme';
import { getDatabase } from '@/database/database';

import { getCategories } from '@/database/repositories/category-repository';

import {
  getRecurringExpenses,
  getAllPendingRecurringExpenses,
  setRecurringExpenseActive,
  deleteRecurringExpense,
} from '@/database/repositories/recurring-expense-repository';

import type { Category } from '@/features/budget/types';
import type {
  RecurringExpense,
  RecurringExpenseOccurrence,
} from '@/features/recurring-expenses/types';

import { generateRecurringExpenseOccurrences } from '@/features/recurring-expenses/generate-occurrences';
import { confirmRecurringExpenseOccurrence } from '@/features/recurring-expenses/confirm-occurrence';
import { dismissRecurringExpenseOccurrence } from '@/features/recurring-expenses/dismiss-occurrence';

export default function RecurringExpensesScreen() {
  const router = useRouter();

  const [expenses, setExpenses] = useState<RecurringExpense[]>([]);
  const [pending, setPending] = useState<RecurringExpenseOccurrence[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);

      const database = await getDatabase();

      await generateRecurringExpenseOccurrences(database);

      const [
        savedExpenses,
        pendingExpenses,
        savedCategories,
      ] = await Promise.all([
        getRecurringExpenses(database),
        getAllPendingRecurringExpenses(database),
        getCategories(database),
      ]);

      setExpenses(savedExpenses);
      setPending(pendingExpenses);
      setCategories(savedCategories);
    } catch (error) {
      console.error('Error loading recurring expenses:', error);

      Alert.alert(
        'Error',
        'No se pudieron cargar los gastos recurrentes.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const formatAmount = (amount: number) =>
    `$${amount.toLocaleString('es-UY')}`;

  const formatDate = (date: string) => {
    const [year, month, day] = date.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString(
      'es-UY',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      },
    );
  };

  const getCategory = (categoryId: number) =>
    categories.find((category) => category.id === categoryId);

  async function handleConfirm(
    occurrence: RecurringExpenseOccurrence,
  ) {
    Alert.alert(
      'Confirmar gasto',
      `¿Registraste "${occurrence.description}" por ${formatAmount(occurrence.amount)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              setIsProcessing(true);

              const database = await getDatabase();

              await confirmRecurringExpenseOccurrence(
                database,
                occurrence.id,
              );

              await loadData();
            } catch (error) {
              console.error('Error confirming recurring expense:', error);

              const message =
                error instanceof Error &&
                error.message === 'CATEGORY_NOT_AVAILABLE'
                  ? 'La categoría ya no está disponible en el mes de este gasto. Revisá la categoría antes de confirmarlo.'
                  : error instanceof Error &&
                      error.message === 'OCCURRENCE_NOT_PENDING'
                    ? 'Este gasto ya no está pendiente.'
                    : 'No se pudo confirmar el gasto.';

              Alert.alert('No se pudo confirmar', message);
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
    );
  }

  async function handleDismiss(
    occurrence: RecurringExpenseOccurrence,
  ) {
    Alert.alert(
      'Descartar gasto',
      `¿Querés descartar "${occurrence.description}"? No se registrará en tus movimientos.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Descartar',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsProcessing(true);

              const database = await getDatabase();

              await dismissRecurringExpenseOccurrence(
                database,
                occurrence.id,
              );

              await loadData();
            } catch (error) {
              console.error('Error dismissing occurrence:', error);

              Alert.alert(
                'Error',
                'No se pudo descartar el gasto.',
              );
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
    );
  }

  function handleToggleActive(expense: RecurringExpense) {
    const action = expense.isActive ? 'Pausar' : 'Reactivar';

    Alert.alert(
      `${action} gasto recurrente`,
      `¿Querés ${action.toLowerCase()} "${expense.description}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: action,
          onPress: async () => {
            try {
              setIsProcessing(true);

              const database = await getDatabase();

              await setRecurringExpenseActive(
                database,
                expense.id,
                !expense.isActive,
              );

              await loadData();
            } catch (error) {
              console.error('Error updating recurring expense:', error);

              Alert.alert(
                'Error',
                'No se pudo actualizar el gasto recurrente.',
              );
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
    );
  }

  function handleDelete(expense: RecurringExpense) {
    Alert.alert(
      'Eliminar plantilla',
      `¿Querés eliminar "${expense.description}"? Los pendientes que ya se generaron se conservarán.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsProcessing(true);

              const database = await getDatabase();

              await deleteRecurringExpense(
                database,
                expense.id,
              );

              await loadData();
            } catch (error) {
              console.error('Error deleting recurring expense:', error);

              Alert.alert(
                'Error',
                'No se pudo eliminar la plantilla.',
              );
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ],
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Cargando gastos recurrentes...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Volver</Text>
        </Pressable>

        <Text style={styles.title}>Gastos recurrentes</Text>

        <Text style={styles.subtitle}>
          Administrá tus pagos periódicos y confirmá cuando los realices.
        </Text>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/recurring-expenses/new')}
        >
          <Text style={styles.addButtonText}>
            + Nueva plantilla
          </Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pendientes</Text>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {pending.length}
            </Text>
          </View>
        </View>

        {pending.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No tenés gastos pendientes
            </Text>

            <Text style={styles.emptyDescription}>
              Cuando corresponda generar un gasto recurrente, aparecerá acá.
            </Text>
          </View>
        ) : (
          pending.map((occurrence) => {
            const category = getCategory(occurrence.categoryId);

            return (
              <View
                key={occurrence.id}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.expenseInfo}>
                    <View
                      style={[
                        styles.categoryIcon,
                        {
                          backgroundColor:
                            category?.color ?? COLORS.surfaceSecondary,
                        },
                      ]}
                    >
                      <Text style={styles.categoryIconText}>
                        {category?.icon ?? '?'}
                      </Text>
                    </View>

                    <View style={styles.expenseText}>
                      <Text style={styles.expenseName}>
                        {occurrence.description}
                      </Text>

                      <Text style={styles.expenseCategory}>
                        {category?.name ?? 'Categoría'}
                      </Text>

                      <Text style={styles.expenseDate}>
                        {formatDate(occurrence.scheduledFor)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.expenseAmount}>
                    {formatAmount(occurrence.amount)}
                  </Text>
                </View>

                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>
                    Pendiente
                  </Text>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    style={styles.confirmButton}
                    onPress={() => handleConfirm(occurrence)}
                    disabled={isProcessing}
                  >
                    <Text style={styles.confirmButtonText}>
                      Confirmar pago
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.dismissButton}
                    onPress={() => handleDismiss(occurrence)}
                    disabled={isProcessing}
                  >
                    <Text style={styles.dismissButtonText}>
                      Descartar
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Plantillas</Text>

        {expenses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              Todavía no tenés plantillas
            </Text>

            <Text style={styles.emptyDescription}>
              Acá aparecerán los gastos mensuales y anuales que configures.
            </Text>
          </View>
        ) : (
          expenses.map((expense) => {
            const category = getCategory(expense.categoryId);

            return (
              <View
                key={expense.id}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.expenseInfo}>
                    <View
                      style={[
                        styles.categoryIcon,
                        {
                          backgroundColor:
                            category?.color ?? COLORS.surfaceSecondary,
                        },
                      ]}
                    >
                      <Text style={styles.categoryIconText}>
                        {category?.icon ?? '?'}
                      </Text>
                    </View>

                    <View style={styles.expenseText}>
                      <Text style={styles.expenseName}>
                        {expense.description}
                      </Text>

                      <Text style={styles.expenseCategory}>
                        {category?.name ?? 'Categoría'}
                      </Text>

                      <Text style={styles.expenseDate}>
                        {expense.frequency === 'monthly'
                          ? `Mensual · Día ${expense.dayOfMonth}`
                          : `Anual · ${expense.dayOfMonth}/${expense.monthOfYear}`}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.expenseAmount}>
                    {formatAmount(expense.amount)}
                  </Text>
                </View>

                <View style={styles.templateFooter}>
                  <Text
                    style={[
                      styles.templateStatus,
                      !expense.isActive && styles.inactiveStatus,
                    ]}
                  >
                    {expense.isActive ? 'Activa' : 'Pausada'}
                  </Text>

                  <View style={styles.templateActions}>
                    <Pressable
                      onPress={() => handleToggleActive(expense)}
                      disabled={isProcessing}
                    >
                      <Text style={styles.actionText}>
                        {expense.isActive ? 'Pausar' : 'Reactivar'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleDelete(expense)}
                      disabled={isProcessing}
                    >
                      <Text style={styles.deleteText}>
                        Eliminar
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40,
    gap: 28,
  },
  header: {
    gap: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  addButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  section: {
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 20,
    minWidth: 26,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignItems: 'center',
  },
  countText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    gap: 13,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  expenseInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIconText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  expenseText: {
    flex: 1,
    gap: 3,
  },
  expenseName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  expenseCategory: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  expenseDate: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  expenseAmount: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  pendingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#49391F',
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pendingBadgeText: {
    color: COLORS.warning,
    fontSize: 11,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 9,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 9,
    padding: 11,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },
  dismissButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  dismissButtonText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    gap: 7,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  templateFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  templateStatus: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  inactiveStatus: {
    color: COLORS.textSecondary,
  },
  templateActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 14,
  },
});
