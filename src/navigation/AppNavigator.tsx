// src/navigation/AppNavigator.tsx
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { HomeScreen } from '../screens/HomeScreen';
import { LogsScreen } from '../screens/LogsScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { ExportScreen } from '../screens/ExportScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { activeShift } = useStore();

  const isActive = activeShift.status !== 'idle';

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.bg,
      card: colors.bgCard,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          headerStyle: {
            backgroundColor: colors.bg,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 0,
          },
          headerTitleStyle: {
            fontSize: 18,
            fontWeight: '800',
            color: colors.text,
            letterSpacing: -0.5,
          },
          tabBarStyle: {
            backgroundColor: isDark ? 'rgba(18,18,26,0.95)' : 'rgba(255,255,255,0.95)',
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingBottom: Platform.OS === 'ios' ? 28 : 10,
            paddingTop: 10,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 0.3,
          },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';
            if (route.name === 'Home') iconName = focused ? 'time' : 'time-outline';
            if (route.name === 'Logs') iconName = focused ? 'list' : 'list-outline';
            if (route.name === 'Stats') iconName = focused ? 'bar-chart' : 'bar-chart-outline';
            if (route.name === 'Export') iconName = focused ? 'share' : 'share-outline';
            if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';
            return <Ionicons name={iconName} size={22} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'TimeTracker',
            tabBarLabel: 'Home',
            tabBarBadge: isActive ? '●' : undefined,
            tabBarBadgeStyle: {
              backgroundColor: activeShift.status === 'on_break' ? colors.warning : colors.success,
              color: colors.success,
              fontSize: 6,
              minWidth: 12,
              height: 12,
              borderRadius: 6,
              lineHeight: 12,
            },
          }}
        />
        <Tab.Screen
          name="Logs"
          component={LogsScreen}
          options={{ title: 'Timesheet Logs', tabBarLabel: 'Logs' }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: 'Statistics', tabBarLabel: 'Stats' }}
        />
        <Tab.Screen
          name="Export"
          component={ExportScreen}
          options={{ title: 'Export', tabBarLabel: 'Export' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings', tabBarLabel: 'Settings' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
