import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { DatabaseProvider } from '../db/DatabaseContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="video/[id]" />
          <Stack.Screen name="channel/[id]" />
          <Stack.Screen name="search" options={{ animation: 'fade' }} />
        </Stack>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
