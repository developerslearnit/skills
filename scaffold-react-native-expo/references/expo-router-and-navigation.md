# Expo Router & Navigation Reference

This reference details the routing, layout configuration, typed navigation, and nested screen patterns using **Expo Router** in `src/app/`.

---

## 1. Route Layout Tree (`src/app/`)

```text
src/app/
├── (auth)/
│   ├── _layout.tsx           # Stack layout for Unauthenticated flows
│   ├── login.tsx             # Login route
│   ├── register.tsx          # Registration route
│   └── forgot-password.tsx   # Password reset
├── (tabs)/
│   ├── _layout.tsx           # Bottom Tabs layout with CustomTabBar
│   ├── home.tsx              # Home tab
│   ├── activity.tsx          # Activity / Transactions tab
│   ├── scan.tsx              # Scan / Action tab
│   └── profile.tsx           # User settings tab
├── [id].tsx                  # Dynamic detail screen
├── modal.tsx                 # Modal presentation route
├── +not-found.tsx            # 404 Fallback
├── _layout.tsx               # Root RootLayout with Providers (Query, Theme, Auth)
└── index.tsx                 # Splash / Initial Redirect Gate
```

---

## 2. Root Layout (`src/app/_layout.tsx`)

> **Styling Engine Provider Note**: The example below illustrates Shopify Restyle (`ThemeProvider`).
> - For **Default StyleSheet**: Omit `<ThemeProvider>` (no third-party provider needed; `useThemeStore` powers `useTheme()`).
> - For **NativeWind**: Import `../../global.css` and invoke `useNativeWindSync()`.
> - For **Unistyles**: Import `@/constants/unistyles` at the top of `_layout.tsx`.
> See [components-and-styling.md](./components-and-styling.md) for full layouts for each styling engine.

```tsx
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@shopify/restyle';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useThemeStore } from '@/hooks/useThemeStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export default function RootLayout() {
  const { initializeAuth, isAuthenticated, isLoading } = useAuthStore();
  const { theme, isDarkMode, initializeTheme } = useThemeStore();

  useEffect(() => {
    initializeAuth();
    initializeTheme();
  }, [initializeAuth, initializeTheme]);

  if (isLoading) {
    return null; // Or custom Splash Loading screen
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="modal"
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
                headerShown: true,
                title: 'Details',
              }}
            />
            <Stack.Screen name="+not-found" options={{ title: 'Oops!' }} />
          </Stack>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
```

---

## 3. Tabs Layout with Custom Tab Bar (`src/app/(tabs)/_layout.tsx`)

```tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { CustomTabBar } from '@/components/CustomTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity' }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
```

---

## 4. Initial Gate (`src/app/index.tsx`)

```tsx
import React from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/hooks/useAuthStore';

export default function Index() {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}
```
