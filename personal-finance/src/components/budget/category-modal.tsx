import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { COLORS } from '@/constants/theme';
import { BudgetCategory } from './category-budget-list';

type CategoryModalProps = {
  visible: boolean;
  category: BudgetCategory | null;
  onClose: () => void;
  onSave: (category: Omit<BudgetCategory, 'spent'>) => void;
  onDelete: () => void;
};

const ICONS = ['🛒', '🏍️', '🎮', '🏠', '💊', '📚', '🍔', '✈️', '📦', '💰'];

const CATEGORY_COLORS = [
  '#3985D6',
  '#D99A36',
  '#9670D8',
  '#48C78E',
  '#E05B64',
  '#E17BA5',
  '#758397',
  '#27A6A1',
];

export default function CategoryModal({
  visible,
  category,
  onClose,
  onSave,
  onDelete,
}: CategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(ICONS[0]);
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [allocated, setAllocated] = useState('');

  useEffect(() => {
    if (visible) {
      setName(category?.name ?? '');
      setIcon(category?.icon ?? ICONS[0]);
      setColor(category?.color ?? CATEGORY_COLORS[0]);
      setAllocated(
        category ? String(category.allocated) : '',
      );
    }
  }, [visible, category]);

  function handleSave() {
    const amount = Number(allocated);

    if (
      !name.trim() ||
      allocated.trim() === '' ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      return;
    }

    onSave({
      id: category?.id ?? Date.now(),
      name: name.trim(),
      icon,
      color,
      allocated: amount,
    });

    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>
              {category ? 'Editar categoría' : 'Nueva categoría'}
            </Text>

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ej. Alimentación"
              placeholderTextColor={COLORS.textSecondary}
              style={styles.input}
              maxLength={30}
            />

            <Text style={styles.label}>Icono</Text>
            <View style={styles.options}>
              {ICONS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setIcon(item)}
                  style={[
                    styles.iconOption,
                    icon === item && styles.selectedOption,
                  ]}
                >
                  <Text style={styles.iconText}>{item}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Color</Text>
            <View style={styles.options}>
              {CATEGORY_COLORS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setColor(item)}
                  style={[
                    styles.colorOption,
                    { backgroundColor: item },
                    color === item && styles.selectedColor,
                  ]}
                />
              ))}
            </View>

            <Text style={styles.label}>Presupuesto asignado</Text>
            <TextInput
              value={allocated}
              onChangeText={setAllocated}
              placeholder="0"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.buttons}>
              <Pressable
                onPress={onClose}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                onPress={handleSave}
                style={styles.saveButton}
              >
                <Text style={styles.saveText}>Guardar</Text>
              </Pressable>
            </View>

            {category && (
              <Pressable
                onPress={onDelete}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>
                  Eliminar categoría desde este mes
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 22,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '700',
    marginBottom: 22,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 10,
    padding: 13,
    color: COLORS.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: COLORS.primary,
  },
  iconText: {
    fontSize: 21,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: COLORS.text,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 28,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSecondary,
  },
  cancelText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },
  saveText: {
    color: '#151922',
    fontWeight: '700',
  },
  deleteButton: {
    padding: 14,
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginTop: 14,
  },
  deleteText: {
    color: COLORS.danger,
    fontWeight: '600',
  },
});