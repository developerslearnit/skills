# NativeWind Styling Reference (Tailwind CSS for React Native)

This reference details the implementation for scaffolding React Native Expo applications using **NativeWind (Tailwind CSS)** for utility-first styling and theme switching.

---

## 1. When to Choose NativeWind

- **Best for**: Developers familiar with Tailwind CSS on the web, teams wanting fast prototyping, utility-class composability, and rapid design iteration.
- **Core Primitives**: Standard `View`, `Text`, `TouchableOpacity`, `ScrollView`, and `SafeAreaView` with `className` props.
- **Dependencies**: `nativewind`, `tailwindcss`, `react-native-reanimated`.

---

## 2. Configuration & Setup

### `tailwind.config.js`
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          light: '#2DD4BF',
        },
        mainBackground: {
          light: '#F8FAFC',
          dark: '#020617',
        },
        cardBackground: {
          light: '#FFFFFF',
          dark: '#0F172A',
        },
      },
    },
  },
  plugins: [],
};
```

### `global.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### `metro.config.js`
```javascript
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
```

---

## 3. Theme Synchronization Hook (`src/hooks/useNativeWindSync.ts`)

```typescript
import { useEffect } from 'react';
import { useColorScheme } from 'nativewind';
import { useThemeStore } from '@/hooks/useThemeStore';

export function useNativeWindSync() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const { resolvedTheme } = useThemeStore();

  useEffect(() => {
    if (colorScheme !== resolvedTheme) {
      setColorScheme(resolvedTheme);
    }
  }, [resolvedTheme, colorScheme, setColorScheme]);
}
```

---

## 4. NativeWind Custom Tab Bar (`src/components/CustomTabBar.tsx`)

```tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Activity, QrCode, User } from 'lucide-react-native';
import { useThemeStore } from '@/hooks/useThemeStore';

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useThemeStore();

  const activeColor = isDarkMode ? '#2DD4BF' : '#0D9488';
  const inactiveColor = isDarkMode ? '#64748B' : '#94A3B8';

  const getIcon = (routeName: string, isFocused: boolean) => {
    const color = isFocused ? activeColor : inactiveColor;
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
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pt-2"
    >
      <View className="flex-row items-center justify-around">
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
              className="flex-1 items-center justify-center py-1"
            >
              {getIcon(route.name, isFocused)}
              <Text
                className={`text-[11px] mt-1 ${
                  isFocused
                    ? 'text-teal-600 dark:text-teal-400 font-semibold'
                    : 'text-slate-400 dark:text-slate-500 font-normal'
                }`}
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
```

---

## 5. Reusable Button with NativeWind (`src/components/Button.tsx`)

```tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';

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
  const getContainerClasses = () => {
    switch (variant) {
      case 'outline':
        return 'bg-transparent border border-teal-600 dark:border-teal-400';
      case 'secondary':
        return 'bg-slate-100 dark:bg-slate-800 border-0';
      case 'primary':
      default:
        return 'bg-teal-600 dark:bg-teal-500 border-0';
    }
  };

  const getTextClasses = () => {
    switch (variant) {
      case 'outline':
        return 'text-teal-600 dark:text-teal-400 font-semibold';
      case 'secondary':
        return 'text-slate-900 dark:text-slate-100 font-semibold';
      case 'primary':
      default:
        return 'text-white font-semibold';
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      className={`rounded-xl py-3 px-6 items-center justify-center ${getContainerClasses()} ${
        disabled ? 'opacity-60' : 'opacity-100'
      }`}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'primary' ? '#ffffff' : '#0D9488'} />
      ) : (
        <Text className={`text-base ${getTextClasses()}`}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}
```

---

## 6. Root Layout Setup (`src/app/_layout.tsx`)

```tsx
import '../../global.css';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useThemeStore } from '@/hooks/useThemeStore';
import { useNativeWindSync } from '@/hooks/useNativeWindSync';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { initializeAuth, isLoading } = useAuthStore();
  const { isDarkMode, initializeTheme } = useThemeStore();

  useNativeWindSync();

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
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Moon, Smartphone, Check } from 'lucide-react-native';
import { useThemeStore, ThemeMode } from '@/hooks/useThemeStore';

interface ThemeOption {
  mode: ThemeMode;
  title: string;
  subtitle: string;
  icon: (color: string) => React.ReactNode;
}

export default function SettingsScreen() {
  const { themeMode, setThemeMode, resolvedTheme, isDarkMode } = useThemeStore();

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
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View className="mb-6">
          <Text className="text-3xl font-bold text-slate-900 dark:text-slate-50">Settings</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Customize application appearance and preferences
          </Text>
        </View>

        <View className="mb-8">
          <Text className="text-xl font-semibold text-slate-900 dark:text-slate-50 mb-4">
            Appearance
          </Text>

          <View className="gap-2">
            {themeOptions.map((opt) => {
              const isSelected = themeMode === opt.mode;

              return (
                <TouchableOpacity
                  key={opt.mode}
                  onPress={() => setThemeMode(opt.mode)}
                  activeOpacity={0.7}
                  className={`flex-row items-center justify-between p-4 rounded-xl border ${
                    isSelected
                      ? 'border-teal-600 dark:border-teal-400 bg-white dark:bg-slate-900'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <View className="flex-row items-center gap-4 flex-1">
                    <View
                      className={`p-2 rounded-lg ${
                        isSelected ? 'bg-teal-600' : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      {opt.icon(
                        isSelected ? '#FFFFFF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                      )}
                    </View>

                    <View className="flex-1">
                      <Text
                        className={`text-base ${
                          isSelected
                            ? 'font-semibold text-slate-900 dark:text-slate-50'
                            : 'font-normal text-slate-900 dark:text-slate-50'
                        }`}
                      >
                        {opt.title}
                      </Text>
                      <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {opt.subtitle}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View className="w-6 h-6 rounded-full bg-teal-600 items-center justify-center">
                      <Check color="#FFFFFF" size={14} />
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
```
