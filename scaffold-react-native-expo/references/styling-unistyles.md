# React Native Unistyles Reference (`react-native-unistyles`)

This reference details the implementation for scaffolding React Native Expo applications using **React Native Unistyles**, a high-performance, dynamic stylesheet engine for React Native with built-in theme switching and zero re-renders.

---

## 1. When to Choose React Native Unistyles

- **Best for**: Developers wanting **C++ powered zero-bridge styling performance**, familiar `StyleSheet.create` syntax with dynamic runtime theme resolution, and automatic orientation/breakpoint handling.
- **Core Primitives**: `createStyleSheet`, `useStyles`, and `UnistylesRuntime`.
- **Dependencies**: `react-native-unistyles`.

---

## 2. Unistyles Configuration & Registration (`src/constants/unistyles.ts`)

```typescript
import { StyleSheet } from 'react-native-unistyles';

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

export const lightTheme = {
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
};

export const darkTheme = {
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

export const breakpoints = {
  xs: 0,
  sm: 300,
  md: 500,
  lg: 800,
  xl: 1200,
};

type AppThemes = {
  light: typeof lightTheme;
  dark: typeof darkTheme;
};

type AppBreakpoints = typeof breakpoints;

declare module 'react-native-unistyles' {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes: {
    light: lightTheme,
    dark: darkTheme,
  },
  breakpoints,
  settings: {
    adaptiveThemes: true,
  },
});
```

---

## 3. Unistyles Custom Tab Bar (`src/components/CustomTabBar.tsx`)

```tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyleSheet, useStyles } from 'react-native-unistyles';
import { Home, Activity, QrCode, User } from 'lucide-react-native';

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { styles, theme } = useStyles(stylesheet);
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
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.tabContainer}>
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
              onPress={onPress}
              style={styles.tabItem}
            >
              {getIcon(route.name, isFocused)}
              <Text style={styles.tabLabel(isFocused)}>
                {typeof label === 'string' ? label : route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const stylesheet = createStyleSheet((theme) => ({
  tabBar: {
    backgroundColor: theme.colors.tabBarBackground,
    borderTopWidth: 1,
    borderTopColor: theme.colors.tabBarBorder,
    paddingTop: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabLabel: (isFocused: boolean) => ({
    fontSize: 11,
    marginTop: 4,
    color: isFocused ? theme.colors.tabBarActive : theme.colors.tabBarInactive,
    fontWeight: isFocused ? '600' : '400',
  }),
}));
```

---

## 4. Reusable Button with Unistyles (`src/components/Button.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { createStyleSheet, useStyles } from 'react-native-unistyles';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  isLoading?: boolean;
  disabled?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
}: ButtonProps) {
  const { styles, theme } = useStyles(stylesheet);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      style={[styles.buttonBase(variant), disabled && styles.disabled]}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === 'outline' ? theme.colors.primary : theme.colors.surface}
        />
      ) : (
        <Text style={styles.buttonText(variant)}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const stylesheet = createStyleSheet((theme) => ({
  buttonBase: (variant: 'primary' | 'secondary' | 'outline') => ({
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadii.m,
    paddingVertical: theme.spacing.m,
    paddingHorizontal: theme.spacing.l,
    backgroundColor:
      variant === 'outline'
        ? 'transparent'
        : variant === 'secondary'
        ? theme.colors.surface
        : theme.colors.primary,
    borderWidth: variant === 'outline' ? 1 : 0,
    borderColor: theme.colors.primary,
  }),
  buttonText: (variant: 'primary' | 'secondary' | 'outline') => ({
    fontSize: 16,
    fontWeight: '600',
    color:
      variant === 'outline'
        ? theme.colors.primary
        : variant === 'secondary'
        ? theme.colors.textPrimary
        : theme.colors.surface,
  }),
  disabled: {
    opacity: 0.6,
  },
}));
```

---

## 5. Root Layout Setup (`src/app/_layout.tsx`)

```tsx
import '@/constants/unistyles';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useThemeStore } from '@/hooks/useThemeStore';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { initializeAuth, isLoading } = useAuthStore();
  const { isDarkMode, initializeTheme } = useThemeStore();

  useEffect(() => {
    initializeAuth();
    initializeTheme();
  }, [initializeAuth, initializeTheme]);

  if (isLoading) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ title: 'Oops!' }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
```

---

## 6. Theme Switcher Settings Screen (`src/features/settings/screens/SettingsScreen.tsx`)

```tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Moon, Smartphone, Check } from 'lucide-react-native';
import { createStyleSheet, useStyles, UnistylesRuntime } from 'react-native-unistyles';
import { useThemeStore, ThemeMode } from '@/hooks/useThemeStore';

interface ThemeOption {
  mode: ThemeMode;
  title: string;
  subtitle: string;
  icon: (color: string) => React.ReactNode;
}

export default function SettingsScreen() {
  const { styles, theme } = useStyles(stylesheet);
  const { themeMode, setThemeMode, resolvedTheme } = useThemeStore();

  const handleSelectMode = async (mode: ThemeMode) => {
    await setThemeMode(mode);
    if (mode === 'system') {
      UnistylesRuntime.setAdaptiveThemes(true);
    } else {
      UnistylesRuntime.setAdaptiveThemes(false);
      UnistylesRuntime.setTheme(mode);
    }
  };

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
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Customize application appearance and preferences</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>

          <View style={styles.cardList}>
            {themeOptions.map((opt) => {
              const isSelected = themeMode === opt.mode;

              return (
                <TouchableOpacity
                  key={opt.mode}
                  onPress={() => handleSelectMode(opt.mode)}
                  activeOpacity={0.7}
                  style={styles.card(isSelected)}
                >
                  <View style={styles.cardLeft}>
                    <View style={styles.iconContainer(isSelected)}>
                      {opt.icon(isSelected ? theme.colors.surface : theme.colors.textPrimary)}
                    </View>

                    <View style={styles.cardTexts}>
                      <Text style={styles.cardTitle(isSelected)}>{opt.title}</Text>
                      <Text style={styles.cardSubtitle}>{opt.subtitle}</Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View style={styles.checkCircle}>
                      <Check color={theme.colors.surface} size={14} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const stylesheet = createStyleSheet((theme) => ({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.mainBackground,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
    color: theme.colors.textSecondary,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: theme.colors.textPrimary,
  },
  cardList: {
    gap: 8,
  },
  card: (isSelected: boolean) => ({
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: isSelected ? theme.colors.primary : theme.colors.cardBorder,
    borderRadius: theme.borderRadii.m,
    padding: theme.spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }),
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  iconContainer: (isSelected: boolean) => ({
    backgroundColor: isSelected ? theme.colors.primary : theme.colors.border,
    borderRadius: theme.borderRadii.s,
    padding: theme.spacing.s,
    alignItems: 'center',
    justifyContent: 'center',
  }),
  cardTexts: {
    flex: 1,
  },
  cardTitle: (isSelected: boolean) => ({
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: isSelected ? '600' : '400',
  }),
  cardSubtitle: {
    fontSize: 12,
    marginTop: 4,
    color: theme.colors.textSecondary,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
```
