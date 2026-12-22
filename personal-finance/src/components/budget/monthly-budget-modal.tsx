
import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';

import { COLORS } from '@/constants/theme';

type MonthlyBudgetModalProps = {
  visible: boolean;
  amount: number;
  onClose: () => void;
  onSave: (amount: number) => void;
};

export default function MonthlyBudgetModal({
  visible,
  amount,
  onClose,
  onSave,
}: MonthlyBudgetModalProps) {
  const [value, setValue] = useState(String(amount));

  useEffect(() => {
    if (visible) {
      setValue(String(amount));
    }
  }, [visible, amount]);

  function handleSave() {
    const parsedAmount = Number(value);

    if (
      value.trim() === '' ||
      !Number.isSafeInteger(parsedAmount) ||
      parsedAmount < 0
    ) {
      return;
    }

    onSave(parsedAmount);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>
            Presupuesto mensual
          </Text>

          <Text style={styles.subtitle}>
            Definí cuánto dinero querés administrar este mes.
          </Text>

          <Text style={styles.label}>
            Importe total (UYU)
          </Text>

          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            keyboardType="numeric"
            placeholder="Ej. 30000"
            placeholderTextColor={COLORS.textSecondary}
          />

          <View style={styles.buttons}>
            <Pressable
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveText}>
                Guardar
              </Text>
            </Pressable>
          </View>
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
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 22,
  },
  title: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 8,
    marginBottom: 22,
    lineHeight: 19,
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    color: COLORS.text,
    fontSize: 18,
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSecondary,
  },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  cancelText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  saveText: {
    color: '#151922',
    fontWeight: '700',
  },
});
