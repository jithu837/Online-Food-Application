import '../global.css';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  CormorantGaramond_500Medium,
  CormorantGaramond_600SemiBold,
  CormorantGaramond_600SemiBold_Italic,
  CormorantGaramond_700Bold,
} from '@expo-google-fonts/cormorant-garamond';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { colors } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { subscribeToAuthChanges } from '@/lib/firebase';
import { AddressSheet } from '@/components/AddressSheet';
import { AuthSheet } from '@/components/AuthSheet';
import { FiltersSheet } from '@/components/FiltersSheet';
import { DishCustomizationSheet } from '@/components/DishCustomizationSheet';
import { CartSheet } from '@/components/CartSheet';
import { ToastBanner } from '@/components/ToastBanner';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_600SemiBold_Italic,
    CormorantGaramond_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  const syncWithBackend = useAppStore((s) => s.syncWithBackend);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const authUser = useAppStore((s) => s.authUser);
  const authReady = useAppStore((s) => s.authReady);
  const guestMode = useAppStore((s) => s.guestMode);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    syncWithBackend();
  }, [syncWithBackend]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      setAuthUser(user);
    });
    return unsubscribe;
  }, [setAuthUser]);

  // Show the full-screen luxury Login page on startup when signed out
  useEffect(() => {
    if (!fontsLoaded && !fontError) return;
    if (!authReady) return;
    const onLogin = segments[0] === 'login';
    if (!authUser && !guestMode && !onLogin) {
      router.replace('/login');
    } else if (authUser && onLogin) {
      router.replace('/(tabs)');
    }
  }, [fontsLoaded, fontError, authReady, authUser, guestMode, segments, router]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <StatusBar style="dark" backgroundColor={colors.background} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: 'fade_from_bottom',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="login"
              options={{
                animation: 'fade',
              }}
            />
            <Stack.Screen
              name="restaurant/[id]"
              options={{
                animation: 'slide_from_right',
              }}
            />
          </Stack>

          {/* Global Bottom Sheets (native @gorhom/bottom-sheet, animated Modal on web) */}
          <AddressSheet />
          <AuthSheet />
          <FiltersSheet />
          <DishCustomizationSheet />
          <CartSheet />

          {/* Global Luxury Pop-Up Toast */}
          <ToastBanner />
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
