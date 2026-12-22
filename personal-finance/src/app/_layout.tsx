
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Stack } from 'expo-router';

import { getDatabase } from '@/database/database';
import { initializeDatabase } from '@/database/schema';
import { seedDatabase } from '@/database/seed';

import { COLORS } from '@/constants/theme';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function setupDatabase() {
      try {
        const database = await getDatabase();

        await initializeDatabase(database);

        await seedDatabase(database);

        setIsReady(true);
      } catch (error) {
        console.error('Database initialization error:', error);

        setError(
          error instanceof Error
            ? error.message
            : 'No se pudo inicializar la base de datos.',
        );
      }
    }

    setupDatabase();
  }, []);

  if (error) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />

        <Stack.Screen
          name="transactions/new"
          options={{ headerShown: false }}
        />

       <Stack.Screen
        name="recurring-expenses"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="recurring-expenses/new"
        options={{ headerShown: false }}
      />
      </Stack>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Preparando aplicación...
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />

      <Stack.Screen
        name="transactions/new"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 14,
  },
  errorTitle: {
    color: COLORS.danger,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  errorMessage: {
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
