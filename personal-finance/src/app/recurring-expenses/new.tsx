
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';

import { COLORS } from '@/constants/theme';
import { getDatabase } from '@/database/database';
import { getCategories } from '@/database/repositories/category-repository';
import { createRecurringExpense } from '@/database/repositories/recurring-expense-repository';

import type { Category } from '@/features/budget/types';
import type {
  NewRecurringExpense,
  RecurringFrequency,
} from '@/features/recurring-expenses/types';

function getTodayDate(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export default function NewRecurringExpenseScreen() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const [frequency, setFrequency] =
    useState<RecurringFrequency>('monthly');

  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [monthOfYear, setMonthOfYear] = useState('1');

  const [startDate, setStartDate] = useState(getTodayDate());
  const [endDate, setEndDate] = useState('');

  function showMessage(title: string, message: string) {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  useEffect(() => {
    async function loadCategories() {
      try {
        const database = await getDatabase();
        const savedCategories = await getCategories(database);

        const availableCategories = savedCategories.filter(
          (category) => category.isActive,
        );

        setCategories(availableCategories);

        if (availableCategories.length > 0) {
          setCategoryId(availableCategories[0].id);
        }
      } catch (error) {
        console.error('Error loading categories:', error);

        showMessage(
          'Error',
          'No se pudieron cargar las categorías.',
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadCategories();
  }, []);

  async function handleSave() {
    if (!description.trim()) {
      showMessage(
        'Falta información',
        'Ingresá una descripción.',
      );
      return;
    }

    const parsedAmount = Number(amount);
    const parsedDay = Number(dayOfMonth);
    const parsedMonth = Number(monthOfYear);

    if (
      !Number.isInteger(parsedAmount) ||
      parsedAmount <= 0
    ) {
      showMessage(
        'Importe inválido',
        'Ingresá un importe entero mayor que cero.',
      );
      return;
    }

    if (categoryId === null) {
      showMessage(
        'Falta una categoría',
        'Seleccioná una categoría para el gasto.',
      );
      return;
    }

    if (
      !Number.isInteger(parsedDay) ||
      parsedDay < 1 ||
      parsedDay > 31
    ) {
      showMessage(
        'Día inválido',
        'El día debe estar entre 1 y 31.',
      );
      return;
    }

    if (
      frequency === 'yearly' &&
      (!Number.isInteger(parsedMonth) ||
        parsedMonth < 1 ||
        parsedMonth > 12)
    ) {
      showMessage(
        'Mes inválido',
        'El mes debe estar entre 1 y 12.',
      );
      return;
    }

    if (!isValidDate(startDate)) {
      showMessage(
        'Fecha inválida',
        'La fecha de inicio debe tener el formato AAAA-MM-DD.',
      );
      return;
    }

    if (endDate.trim() && !isValidDate(endDate)) {
      showMessage(
        'Fecha inválida',
        'La fecha de finalización debe tener el formato AAAA-MM-DD.',
      );
      return;
    }

    if (endDate.trim() && endDate < startDate) {
      showMessage(
        'Fechas inválidas',
        'La fecha de finalización no puede ser anterior a la fecha de inicio.',
      );
      return;
    }

    const recurringExpense: NewRecurringExpense = {
      categoryId,
      description: description.trim(),
      amount: parsedAmount,
      frequency,
      dayOfMonth: parsedDay,
      monthOfYear:
        frequency === 'yearly' ? parsedMonth : null,
      startDate,
      endDate: endDate.trim() || null,
    };

    try {
      setIsSaving(true);

      const database = await getDatabase();

      await createRecurringExpense(
        database,
        recurringExpense,
      );

      router.back();
    } catch (error) {
      console.error('Error creating recurring expense:', error);

      showMessage(
        'Error',
        'No se pudo guardar el gasto recurrente.',
      );
    } finally {
      setIsSaving(false);
    }
  }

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
        <Pressable onPress={() => router.replace('/recurring-expenses')}>
          <Text style={styles.backText}>‹ Volver</Text>
        </Pressable>

        <Text style={styles.title}>
          Nuevo gasto recurrente
        </Text>

        <Text style={styles.subtitle}>
          Configurá un gasto que se repite periódicamente.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Descripción</Text>

        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Ej. Alquiler"
          placeholderTextColor={COLORS.textSecondary}
          maxLength={100}
        />

        <Text style={styles.label}>Importe</Text>

        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Ej. 15000"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="number-pad"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categoría</Text>

        {categories.length === 0 ? (
          <Text style={styles.emptyText}>
            No hay categorías disponibles.
          </Text>
        ) : (
          <View style={styles.categoryList}>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryOption,
                  categoryId === category.id &&
                    styles.categoryOptionSelected,
                ]}
                onPress={() => setCategoryId(category.id)}
              >
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: category.color },
                  ]}
                >
                  <Text style={styles.categoryIconText}>
                    {category.icon}
                  </Text>
                </View>

                <Text style={styles.categoryName}>
                  {category.name}
                </Text>

                {categoryId === category.id && (
                  <Text style={styles.selectedMark}>✓</Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Frecuencia</Text>

        <View style={styles.frequencyContainer}>
          <Pressable
            style={[
              styles.frequencyOption,
              frequency === 'monthly' &&
                styles.frequencyOptionSelected,
            ]}
            onPress={() => setFrequency('monthly')}
          >
            <Text
              style={[
                styles.frequencyText,
                frequency === 'monthly' &&
                  styles.frequencyTextSelected,
              ]}
            >
              Mensual
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.frequencyOption,
              frequency === 'yearly' &&
                styles.frequencyOptionSelected,
            ]}
            onPress={() => setFrequency('yearly')}
          >
            <Text
              style={[
                styles.frequencyText,
                frequency === 'yearly' &&
                  styles.frequencyTextSelected,
              ]}
            >
              Anual
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Día del mes</Text>

        <TextInput
          style={styles.input}
          value={dayOfMonth}
          onChangeText={setDayOfMonth}
          keyboardType="number-pad"
          placeholder="1 a 31"
          placeholderTextColor={COLORS.textSecondary}
        />

        {frequency === 'yearly' && (
          <>
            <Text style={styles.label}>Mes del año</Text>

            <TextInput
              style={styles.input}
              value={monthOfYear}
              onChangeText={setMonthOfYear}
              keyboardType="number-pad"
              placeholder="1 a 12"
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.helperText}>
              1 = Enero, 2 = Febrero, ..., 12 = Diciembre.
            </Text>
          </>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vigencia</Text>

        <Text style={styles.label}>Fecha de inicio</Text>

        <TextInput
          style={styles.input}
          value={startDate}
          onChangeText={setStartDate}
          placeholder="AAAA-MM-DD"
          placeholderTextColor={COLORS.textSecondary}
          autoCapitalize="none"
        />

        <Text style={styles.label}>
          Fecha de finalización (opcional)
        </Text>

        <TextInput
          style={styles.input}
          value={endDate}
          onChangeText={setEndDate}
          placeholder="AAAA-MM-DD"
          placeholderTextColor={COLORS.textSecondary}
          autoCapitalize="none"
        />
      </View>

      <Pressable
        style={[
          styles.saveButton,
          (isSaving || categories.length === 0) &&
            styles.saveButtonDisabled,
        ]}
        onPress={handleSave}
        disabled={isSaving || categories.length === 0}
      >
        {isSaving ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.saveButtonText}>
            Crear gasto recurrente
          </Text>
        )}
      </Pressable>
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
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: 25,
  },
  backText: {
    color: COLORS.primary,
    fontSize: 16,
    marginBottom: 20,
  },
  title: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 15,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 13,
    color: COLORS.text,
    fontSize: 15,
  },
  categoryList: {
    gap: 9,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSecondary,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryOptionSelected: {
    borderColor: COLORS.primary,
  },
  categoryIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  categoryIconText: {
    fontSize: 18,
  },
  categoryName: {
    color: COLORS.text,
    fontSize: 14,
    flex: 1,
  },
  selectedMark: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  frequencyContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  frequencyOption: {
    flex: 1,
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  frequencyOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryDark,
  },
  frequencyText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  frequencyTextSelected: {
    color: COLORS.white,
  },
  helperText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 7,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 5,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: '700',
  },
});
