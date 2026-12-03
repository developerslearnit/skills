# React Native Default Styling Reference (`StyleSheet.create` + Design Tokens)

This reference details the implementation for scaffolding React Native Expo applications using **React Native Default Styling (`StyleSheet.create`)** combined with centralized typed design tokens and light/dark theme switching.

---

## 1. When to Choose React Native Default Styling

- **Best for**: Teams wanting **zero third-party styling dependencies**, standard React Native conventions, maximum engine stability, and fast build times.
- **Core Primitives**: Built-in `View`, `Text`, `TouchableOpacity`, `ScrollView`, and `SafeAreaView` (from `react-native-safe-area-context`).
- **Dependencies**: None! Uses React Native built-in `StyleSheet`.

---

## 2. Design Tokens & Theme Definition (`src/constants/theme.ts`)

```typescript
import { useThemeStore } from '@/hooks/useThemeStore';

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

export const spacing = {
  none: 0,
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
} as const;

export const borderRadii = {
  none: 0,
  s: 6,
  m: 12,
  l: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  header: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  subheader: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
} as const;

export const lightColors = {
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
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  mainBackground: palette.slate950,
  surface: palette.slate900,
  cardBackground: palette.slate900,
  primary: palette.tealPrimary,
  primaryDark: palette.tealDark,
  primaryLight: palette.tealLight,
  textPrimary: palette.slate50,
  textSecondary: palette.slate400,
  textTertiary: palette.slate600,
  border: palette.slate800,
  cardBorder: palette.slate800,
  error: palette.red500,
  success: palette.green500,
  warning: palette.amber500,
  tabBarBackground: palette.slate900,
  tabBarBorder: palette.slate800,
  tabBarActive: palette.tealLight,
  tabBarInactive: palette.slate600,
};

export interface Theme {
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadii: typeof borderRadii;
  typography: typeof typography;
  isDarkMode: boolean;
}

export const lightTheme: Theme = {
  colors: lightColors,
  spacing,
  borderRadii,
  typography,
  isDarkMode: false,
};

export const darkTheme: Theme = {
  colors: darkColors,
  spacing,
  borderRadii,
  typography,
  isDarkMode: true,
};

/**
 * Custom hook to consume active theme tokens directly inside components
 */
export function useTheme(): Theme {
  const isDarkMode = useThemeStore((s) => s.isDarkMode);
  return isDarkMode ? darkTheme : lightTheme;
}
```

---

## 3. Dynamic Themed Styles Pattern (`src/styles/createThemedStyles.ts`)

```typescript
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Theme, useTheme } from '@/constants/theme';

export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (theme: Theme) => T
): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme]);
}
```

---

## 4. Default StyleSheet Custom Tab Bar (`src/components/CustomTabBar.tsx`)

```tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Activity, QrCode, User } from 'lucide-react-native';
import { useTheme } from '@/constants/theme';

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
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: theme.colors.tabBarBackground,
          borderTopColor: theme.colors.tabBarBorder,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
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
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={styles.tabItem}
            >
              {getIcon(route.name, isFocused)}
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? theme.colors.tabBarActive : theme.colors.tabBarInactive,
                    fontWeight: isFocused ? '600' : '400',
                  },
                ]}
              >
                {typeof label === 'string' ? label : route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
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
  tabLabel: {
    fontSize: 11,
    marginTop: 4,
  },
});
```

---

## 5. Reusable Button with StyleSheet (`src/components/Button.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '@/constants/theme';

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
  const theme = useTheme();

  const getContainerStyle = () => {
    switch (variant) {
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: theme.colors.primary,
        };
      case 'secondary':
        return {
          backgroundColor: theme.colors.surface,
          borderWidth: 0,
        };
      case 'primary':
      default:
        return {
          backgroundColor: theme.colors.primary,
          borderWidth: 0,
        };
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'outline':
        return theme.colors.primary;
      case 'secondary':
        return theme.colors.textPrimary;
      case 'primary':
      default:
        return theme.colors.surface;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      style={[
        styles.buttonBase,
        getContainerStyle(),
        {
          borderRadius: theme.borderRadii.m,
          paddingVertical: theme.spacing.m,
          paddingHorizontal: theme.spacing.l,
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.buttonText, { color: getTextColor() }]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
```

---

## 6. Root Layout Setup (`src/app/_layout.tsx`)

```tsx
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

## 7. Theme Switcher Settings Screen (`src/features/settings/screens/SettingsScreen.tsx`)

```tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Moon, Smartphone, Check } from 'lucide-react-native';
import { useTheme } from '@/constants/theme';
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
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.mainBackground }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Customize application appearance and preferences
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Appearance</Text>

          <View style={styles.cardList}>
            {themeOptions.map((opt) => {
              const isSelected = themeMode === opt.mode;

              return (
                <TouchableOpacity
                  key={opt.mode}
                  onPress={() => setThemeMode(opt.mode)}
                  activeOpacity={0.7}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.colors.cardBackground,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.cardBorder,
                      borderRadius: theme.borderRadii.m,
                      padding: theme.spacing.m,
                    },
                  ]}
                >
                  <View style={styles.cardLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        {
                          backgroundColor: isSelected ? theme.colors.primary : theme.colors.border,
                          borderRadius: theme.borderRadii.s,
                          padding: theme.spacing.s,
                        },
                      ]}
                    >
                      {opt.icon(isSelected ? theme.colors.surface : theme.colors.textPrimary)}
                    </View>

                    <View style={styles.cardTexts}>
                      <Text
                        style={[
                          styles.cardTitle,
                          {
                            color: theme.colors.textPrimary,
                            fontWeight: isSelected ? '600' : '400',
                          },
                        ]}
                      >
                        {opt.title}
                      </Text>
                      <Text style={[styles.cardSubtitle, { color: theme.colors.textSecondary }]}>
                        {opt.subtitle}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View style={[styles.checkCircle, { backgroundColor: theme.colors.primary }]}>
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  cardList: {
    gap: 8,
  },
  card: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTexts: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```
