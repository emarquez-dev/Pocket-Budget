
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { COLORS } from '@/constants/theme';
import { getDatabase } from '@/database/database';
import { getCategories } from '@/database/repositories/category-repository';
import { getMonthlyBudget } from '@/database/repositories/monthly-budget-repository';

import {
  createTransaction,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from '@/database/repositories/transaction-repository';

import type { Category } from '@/features/budget/types';

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

function isCategoryAvailableOnDate(
  category: Category,
  date: string,
): boolean {
  const [year, month] = date.split('-').map(Number);
  const selectedDate = year * 12 + month;

  if (
    category.createdYear !== undefined &&
    category.createdMonth !== undefined
  ) {
    const createdDate =
      category.createdYear * 12 + category.createdMonth;

    if (createdDate > selectedDate) {
      return false;
    }
  }

  if (
    category.deletedYear !== undefined &&
    category.deletedMonth !== undefined
  ) {
    const deletedDate =
      category.deletedYear * 12 + category.deletedMonth;

    if (deletedDate <= selectedDate) {
      return false;
    }
  }

  return true;
}

export default function NewTransactionScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [occurredOn, setOccurredOn] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadForm();
  }, [id]);

  async function loadForm() {
    setIsLoading(true);

    try {
      const database = await getDatabase();
      const availableCategories = await getCategories(database);

      if (isEditing && id) {
        const transaction = await getTransactionById(
          database,
          Number(id),
        );

        if (!transaction) {
          showMessage(
            'Error',
            'No se encontró el movimiento.',
          );

          router.back();
          return;
        }

        setDescription(transaction.description);
        setAmount(String(transaction.amount));
        setOccurredOn(transaction.occurredOn);
        setSelectedCategoryId(transaction.categoryId);

        setCategories(availableCategories);
      } else {
        const activeCategories = availableCategories.filter(
          (category) => category.isActive,
        );

        setCategories(activeCategories);

        if (activeCategories.length > 0) {
          setSelectedCategoryId(activeCategories[0].id);
        }
      }
    } catch (error) {
      console.error('Error loading transaction form:', error);

      showMessage(
        'Error',
        'No se pudo cargar el formulario.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  function isValidDate(date: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return false;
    }

    const [year, month, day] = date.split('-').map(Number);
    const parsedDate = new Date(year, month - 1, day);

    return (
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day
    );
  }

  async function handleSave() {
    if (isSaving) return;

    const trimmedDescription = description.trim();
    const parsedAmount = Number(amount);

    if (!trimmedDescription) {
      showMessage(
        'Descripción requerida',
        'Ingresá una descripción para el gasto.',
      );
      return;
    }

    if (
      !amount.trim() ||
      !Number.isSafeInteger(parsedAmount) ||
      parsedAmount <= 0
    ) {
      showMessage(
        'Importe inválido',
        'Ingresá un importe entero mayor que cero.',
      );
      return;
    }

    if (selectedCategoryId === null) {
      showMessage(
        'Categoría requerida',
        'Seleccioná una categoría para el gasto.',
      );
      return;
    }

    if (!isValidDate(occurredOn)) {
      showMessage(
        'Fecha inválida',
        'Ingresá una fecha válida con el formato AAAA-MM-DD.',
      );
      return;
    }

    setIsSaving(true);

    try {
      const database = await getDatabase();

      const [year, month] = occurredOn.split('-').map(Number);

      const monthlyBudget = await getMonthlyBudget(
        database,
        year,
        month,
      );

      if (!monthlyBudget) {
        showMessage(
          'Presupuesto inexistente',
          'No existe un presupuesto para el mes seleccionado. Primero configurá ese mes en la sección Presupuesto.',
        );
        return;
      }

      const categoryExists = monthlyBudget.categories.some(
        (category) => category.categoryId === selectedCategoryId,
      );

      if (!categoryExists) {
        showMessage(
          'Categoría no disponible',
          'La categoría seleccionada no está incluida en el presupuesto de ese mes.',
        );
        return;
      }

      const selectedCategory = categories.find(
        (category) => category.id === selectedCategoryId,
      );

      if (
        !selectedCategory ||
        !isCategoryAvailableOnDate(selectedCategory, occurredOn)
      ) {
        showMessage(
          'Categoría no disponible',
          'Esta categoría no está disponible para la fecha seleccionada.',
        );
        return;
      }

      const transactionData = {
        monthlyBudgetId: monthlyBudget.id,
        categoryId: selectedCategoryId,
        description: trimmedDescription,
        amount: parsedAmount,
        occurredOn,
      };

      if (isEditing && id) {
        await updateTransaction(
          database,
          Number(id),
          transactionData,
        );
      } else {
        await createTransaction(database, transactionData);
      }

      router.back();
    } catch (error) {
      console.error('Error saving transaction:', error);

      showMessage(
        'Error',
        'No se pudo guardar el movimiento.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteCurrentTransaction() {
    if (!id || !isEditing || isSaving) return;

    try {
      setIsSaving(true);

      const database = await getDatabase();

      await deleteTransaction(
        database,
        Number(id),
      );

      router.back();
    } catch (error) {
      console.error('Error deleting transaction:', error);

      showMessage(
        'Error',
        'No se pudo eliminar el movimiento.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete() {
    if (!id || !isEditing || isSaving) return;

    const message =
      '¿Estás seguro de que querés eliminar este gasto? Esta acción no se puede deshacer.';

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        void deleteCurrentTransaction();
      }

      return;
    }

    Alert.alert(
      'Eliminar movimiento',
      message,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void deleteCurrentTransaction();
          },
        },
      ],
    );
  }

  const visibleCategories = categories.filter(
    (category) =>
      (category.isActive ||
        (isEditing && category.id === selectedCategoryId)) &&
      isCategoryAvailableOnDate(category, occurredOn),
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>

        <Text style={styles.title}>
          {isEditing ? 'Editar gasto' : 'Nuevo gasto'}
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Descripción</Text>

        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Ej. Supermercado"
          placeholderTextColor={COLORS.textSecondary}
          maxLength={100}
        />

        <Text style={styles.label}>Importe</Text>

        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Ej. 1500"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Fecha</Text>

        <TextInput
          style={styles.input}
          value={occurredOn}
          onChangeText={setOccurredOn}
          placeholder="AAAA-MM-DD"
          placeholderTextColor={COLORS.textSecondary}
          maxLength={10}
        />

        <Text style={styles.label}>Categoría</Text>

        {visibleCategories.length === 0 ? (
          <Text style={styles.emptyText}>
            No hay categorías disponibles.
          </Text>
        ) : (
          <View style={styles.categoriesContainer}>
            {visibleCategories.map((category) => {
              const isSelected =
                selectedCategoryId === category.id;

              return (
                <Pressable
                  key={category.id}
                  style={[
                    styles.categoryOption,
                    isSelected && styles.categoryOptionSelected,
                  ]}
                  onPress={() =>
                    setSelectedCategoryId(category.id)
                  }
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      {
                        backgroundColor: category.color + '22',
                      },
                    ]}
                  >
                    <Text style={styles.categoryEmoji}>
                      {category.icon}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextSelected,
                    ]}
                  >
                    {category.name}
                  </Text>

                  {isSelected && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        <Pressable
          style={[
            styles.saveButton,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color={COLORS.background} />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditing
                ? 'Guardar cambios'
                : 'Guardar gasto'}
            </Text>
          )}
        </Pressable>

        {isEditing && (
          <Pressable
            style={[
              styles.deleteButton,
              isSaving && styles.disabledButton,
            ]}
            onPress={handleDelete}
            disabled={isSaving}
          >
            <Text style={styles.deleteButtonText}>
              {isSaving ? 'Procesando...' : 'Eliminar movimiento'}
            </Text>
          </Pressable>
        )}
      </View>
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
    paddingBottom: 50,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: 36,
    lineHeight: 40,
  },
  title: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '700',
  },
  form: {
    gap: 12,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 15,
    color: COLORS.text,
    fontSize: 15,
  },
  categoriesContainer: {
    gap: 9,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
  },
  categoryOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceSecondary,
  },
  categoryIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryEmoji: {
    fontSize: 19,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    flex: 1,
  },
  categoryTextSelected: {
    color: COLORS.text,
    fontWeight: '600',
  },
  checkmark: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    padding: 12,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 17,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  deleteButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 14,
    padding: 17,
    alignItems: 'center',
    marginTop: 12,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '600',
  },
});
