
import { View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import AddTransactionButton from '@/components/add-transaction-button';

export default function TabLayout() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: {
            backgroundColor: COLORS.background,
          },
          tabBarStyle: {
            backgroundColor: COLORS.surface,
            borderTopColor: COLORS.border,
            height: 85,
            paddingTop: 8,
            paddingBottom: 20,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="home-outline"
                size={size}
                color={String(color)}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="movements"
          options={{
            title: 'Movimientos',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="swap-horizontal-outline"
                size={size}
                color={String(color)}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="budget"
          options={{
            title: 'Presupuesto',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="wallet-outline"
                size={size}
                color={String(color)}
              />
            ),
          }}
        />
      </Tabs>

      <AddTransactionButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
