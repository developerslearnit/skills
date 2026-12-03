# Shopify Restyle Styling Reference (`@shopify/restyle`)

This reference details the complete implementation for scaffolding React Native Expo applications using **Shopify Restyle (`@shopify/restyle`)** for type-safe, variant-driven UI development.

---

## 1. When to Choose Shopify Restyle

- **Best for**: Teams seeking 100% TypeScript type safety for all style props, strict design system tokens, and component variants (`variant="header"`, `padding="m"`, `color="primary"`).
- **Core Primitives**: Typed `Box`, `Text`, `SafeAreaBox`.
- **Dependencies**: `@shopify/restyle`.

---

## 2. Restyle Theme & Primitives Definition (`src/constants/theme.ts`)

```typescript
import { createTheme, createBox, createText, useTheme as useRestyleTheme } from '@shopify/restyle';
import { SafeAreaView } from 'react-native-safe-area-context';

export const palette = {
  tealPrimary: '#0D9488',
  tealDark: '#0F766E',
  tealLight: '#2DD4BF',
  slate950: '#020617',
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate300: '#CBD5E1',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',
  slate50: '#F8FAFC',
  white: '#FFFFFF',
  black: '#000000',
  red500: '#EF4444',
  green500: '#10B981',
  amber500: '#F59E0B',
};

export const lightTheme = createTheme({
  colors: {
    mainBackground: palette.slate50,
    surface: palette.white,
    cardBackground: palette.white,
    primary: palette.tealPrimary,
    primaryDark: palette.tealDark,
    primaryLight: palette.tealLight,
    textPrimary: palette.slate900,
    textSecondary: palette.slate500,
    textTertiary: palette.slate400,
    border: palette.slate200,
    cardBorder: palette.slate200,
    error: palette.red500,
    success: palette.green500,
    warning: palette.amber500,
    tabBarBackground: palette.white,
    tabBarBorder: palette.slate200,
    tabBarActive: palette.tealPrimary,
    tabBarInactive: palette.slate400,
  },
  spacing: {
    none: 0,
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadii: {
    none: 0,
    s: 6,
    m: 12,
    l: 16,
    xl: 24,
    full: 9999,
  },
  breakpoints: {
    phone: 0,
    tablet: 768,
  },
  textVariants: {
    defaults: {
      color: 'textPrimary',
      fontSize: 16,
    },
    header: {
      fontWeight: '700',
      fontSize: 28,
      lineHeight: 34,
      color: 'textPrimary',
    },
    subheader: {
      fontWeight: '600',
      fontSize: 20,
      lineHeight: 26,
      color: 'textPrimary',
    },
    body: {
      fontSize: 16,
      lineHeight: 24,
      color: 'textPrimary',
    },
    caption: {
      fontSize: 12,
      lineHeight: 16,
      color: 'textSecondary',
    },
    button: {
      fontWeight: '600',
      fontSize: 16,
      color: 'white',
    },
  },
});

export type Theme = typeof lightTheme;

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    mainBackground: palette.slate950,
    surface: palette.slate900,
    cardBackground: palette.slate900,
    textPrimary: palette.slate50,
    textSecondary: palette.slate400,
    textTertiary: palette.slate600,
    border: palette.slate800,
    cardBorder: palette.slate800,
    tabBarBackground: palette.slate900,
    tabBarBorder: palette.slate800,
    tabBarActive: palette.tealLight,
    tabBarInactive: palette.slate600,
  },
};

// Type-safe Restyle UI Primitives
export const Box = createBox<Theme>();
export const Text = createText<Theme>();
export const SafeAreaBox = createBox<Theme, React.ComponentProps<typeof SafeAreaView>>(SafeAreaView);
export const useTheme = () => useRestyleTheme<Theme>();
```

---

## 3. Restyle Custom Tab Bar (`src/components/CustomTabBar.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Activity, QrCode, User } from 'lucide-react-native';
import { Box, Text, useTheme } from '@/constants/theme';

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const getIcon = (routeName: string, isFocused: boolean) => {
    const color = isFocused ? theme.colors.tabBarActive : theme.colors.tabBarInactive;
    const size = 22;

    switch (routeName) {
      case 'home':
        return <Home color={color} size={size} />;
      case 'activity':
        return <Activity color={color} size={size} />;
      case 'scan':
        return <QrCode color={color} size={size} />;
      case 'profile':
        return <User color={color} size={size} />;
      default:
        return <Home color={color} size={size} />;
    }
  };

  return (
    <Box
      backgroundColor="tabBarBackground"
      borderTopWidth={1}
      borderTopColor="tabBarBorder"
      paddingTop="xs"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <Box flexDirection="row" justifyContent="space-around" alignItems="center">
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 }}
            >
              {getIcon(route.name, isFocused)}
              <Text
                variant="caption"
                color={isFocused ? 'tabBarActive' : 'tabBarInactive'}
                style={{ fontSize: 11, marginTop: 4, fontWeight: isFocused ? '600' : '400' }}
              >
                {typeof label === 'string' ? label : route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Box>
    </Box>
  );
}
```

---

## 4. Reusable Restyle Button (`src/components/Button.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity, ActivityIndicator } from 'react-native';
import { Box, Text, useTheme } from '@/constants/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  isLoading?: boolean;
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', isLoading = false, disabled = false }: ButtonProps) {
  const theme = useTheme();

  const isOutline = variant === 'outline';
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || isLoading} activeOpacity={0.8}>
      <Box
        backgroundColor={isOutline ? 'transparent' : isSecondary ? 'surface' : 'primary'}
        borderWidth={isOutline ? 1 : 0}
        borderColor="primary"
        borderRadius="m"
        paddingVertical="m"
        paddingHorizontal="l"
        alignItems="center"
        justifyContent="center"
        opacity={disabled ? 0.6 : 1}
      >
        {isLoading ? (
          <ActivityIndicator color={isOutline ? theme.colors.primary : theme.colors.surface} />
        ) : (
          <Text
            variant="button"
            color={isOutline ? 'primary' : isSecondary ? 'textPrimary' : 'surface'}
          >
            {label}
          </Text>
        )}
      </Box>
    </TouchableOpacity>
  );
}
```

---

## 5. Root Layout Provider Hierarchy (`src/app/_layout.tsx`)

```tsx
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@shopify/restyle';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useThemeStore } from '@/hooks/useThemeStore';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { initializeAuth, isLoading } = useAuthStore();
  const { theme, isDarkMode, initializeTheme } = useThemeStore();

  useEffect(() => {
    initializeAuth();
    initializeTheme();
  }, [initializeAuth, initializeTheme]);

  if (isLoading) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" options={{ title: 'Oops!' }} />
          </Stack>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
```

---

## 6. Theme Switcher Settings Screen (`src/features/settings/screens/SettingsScreen.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity, ScrollView } from 'react-native';
import { Sun, Moon, Smartphone, Check } from 'lucide-react-native';
import { Box, Text, SafeAreaBox, useTheme } from '@/constants/theme';
import { useThemeStore, ThemeMode } from '@/hooks/useThemeStore';

interface ThemeOption {
  mode: ThemeMode;
  title: string;
  subtitle: string;
  icon: (color: string) => React.ReactNode;
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { themeMode, setThemeMode, resolvedTheme } = useThemeStore();

  const themeOptions: ThemeOption[] = [
    {
      mode: 'system',
      title: 'System Default',
      subtitle: `Follow device theme (Currently ${resolvedTheme})`,
      icon: (color) => <Smartphone color={color} size={22} />,
    },
    {
      mode: 'light',
      title: 'Light Mode',
      subtitle: 'Classic clean white appearance',
      icon: (color) => <Sun color={color} size={22} />,
    },
    {
      mode: 'dark',
      title: 'Dark Mode',
      subtitle: 'Easy on the eyes in low-light conditions',
      icon: (color) => <Moon color={color} size={22} />,
    },
  ];

  return (
    <SafeAreaBox flex={1} backgroundColor="mainBackground">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Box marginBottom="l">
          <Text variant="header">Settings</Text>
          <Text variant="caption" marginTop="xs">
            Customize application appearance and preferences
          </Text>
        </Box>

        <Box marginBottom="xl">
          <Text variant="subheader" marginBottom="m">Appearance</Text>
          <Box gap="s">
            {themeOptions.map((opt) => {
              const isSelected = themeMode === opt.mode;

              return (
                <TouchableOpacity
                  key={opt.mode}
                  onPress={() => setThemeMode(opt.mode)}
                  activeOpacity={0.7}
                >
                  <Box
                    backgroundColor="cardBackground"
                    borderWidth={1}
                    borderColor={isSelected ? 'primary' : 'cardBorder'}
                    borderRadius="m"
                    padding="m"
                    flexDirection="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Box flexDirection="row" alignItems="center" gap="m" flex={1}>
                      <Box
                        backgroundColor={isSelected ? 'primary' : 'border'}
                        padding="s"
                        borderRadius="s"
                      >
                        {opt.icon(isSelected ? theme.colors.surface : theme.colors.textPrimary)}
                      </Box>
                      <Box flex={1}>
                        <Text variant="body" fontWeight={isSelected ? '600' : '400'}>
                          {opt.title}
                        </Text>
                        <Text variant="caption" marginTop="xs">
                          {opt.subtitle}
                        </Text>
                      </Box>
                    </Box>

                    {isSelected && (
                      <Box backgroundColor="primary" borderRadius="full" padding="xs">
                        <Check color={theme.colors.surface} size={14} />
                      </Box>
                    )}
                  </Box>
                </TouchableOpacity>
              );
            })}
          </Box>
        </Box>
      </ScrollView>
    </SafeAreaBox>
  );
}
```
