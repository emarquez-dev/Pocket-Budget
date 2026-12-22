
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { COLORS } from '@/constants/theme';

type MonthSelectorProps = {
  year: number;
  month: number;
  onPrevious: () => void;
  onNext: () => void;
};

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export default function MonthSelector({
  year,
  month,
  onPrevious,
  onNext,
}: MonthSelectorProps) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onPrevious} style={styles.arrow}>
        <Text style={styles.arrowText}>‹</Text>
      </Pressable>

      <View style={styles.monthContainer}>
        <Text style={styles.month}>
          {MONTHS[month - 1]}
        </Text>
        <Text style={styles.year}>{year}</Text>
      </View>

      <Pressable onPress={onNext} style={styles.arrow}>
        <Text style={styles.arrowText}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  arrow: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: COLORS.primary,
    fontSize: 30,
    lineHeight: 34,
  },
  monthContainer: {
    alignItems: 'center',
  },
  month: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  year: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
