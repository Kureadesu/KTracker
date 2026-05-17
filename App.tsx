import React, { useEffect, useState } from 'react';
import { Alert, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { useStore } from './src/store/useStore';

/*
export default function App() {
  const loadLogs     = useStore(s => s.loadLogs);
  const loadSettings = useStore(s => s.loadSettings);
  const activeShift  = useStore(s => s.activeShift);
  const settings     = useStore(s => s.settings);
  const timeOut      = useStore(s => s.timeOut);
  const setTheme     = useStore(s => s.setTheme);

  const colorScheme = useColorScheme();
  const [ready, setReady] = useState(false);

  // 1. Load persisted data once on mount
  useEffect(() => {
    (async () => {
      await loadSettings();
      await loadLogs();
      setReady(true);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Sync theme after settings are loaded
  useEffect(() => {
    if (!ready) return;
    const isDark =
      settings.theme === 'system' ? colorScheme === 'dark' : settings.theme === 'dark';
    setTheme(isDark);
  }, [ready, settings.theme, colorScheme, setTheme]);

  // 3. Warn about stale unfinished shifts (after data is ready)
  useEffect(() => {
    if (!ready) return;
    if (activeShift.status === 'idle' || !activeShift.timeIn) return;

    const hoursDiff =
      (Date.now() - new Date(activeShift.timeIn).getTime()) / (1000 * 60 * 60);

    if (hoursDiff > 16) {
      const timeInStr = new Date(activeShift.timeIn).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      Alert.alert(
        'Unfinished Shift Detected',
        `You have an open shift from ${timeInStr}. Would you like to clock out now?`,
        [
          { text: 'Dismiss', style: 'cancel' },
          { text: 'Clock Out Now', onPress: () => timeOut() },
        ]
      );
    }
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Resolve isDark for StatusBar — safe to derive inline
  const isDark =
    settings.theme === 'system' ? colorScheme === 'dark' : settings.theme === 'dark';

  if (!ready) return null; // splash stays visible while loading

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
*/
export default function App() {
  return (
    <AppNavigator />
  )
}