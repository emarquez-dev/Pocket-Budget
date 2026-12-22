
import { Pressable, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { COLORS } from '@/constants/theme';

export default function AddTransactionButton() {
  return (
    <Pressable
      style={styles.button}
      onPress={() => router.push('/transactions/new')}
    >
      <Text style={styles.icon}>＋</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 22,
    bottom: 105,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  icon: {
    color: COLORS.background,
    fontSize: 34,
    fontWeight: '400',
    lineHeight: 38,
  },
});
