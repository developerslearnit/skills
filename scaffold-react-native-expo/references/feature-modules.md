# Feature Modules & Settings Theme Switcher Reference

This reference details the **Feature-Driven Architecture** in `src/features/`, including domain module folder structure, feature screens, and the built-in **Theme Settings Screen** supporting System, Light, and Dark mode switching across any selected styling engine (Shopify Restyle, Default StyleSheet, NativeWind, or Unistyles).

---

## 1. Feature Folder Layout

```text
src/features/
├── settings/
│   ├── screens/
│   │   └── SettingsScreen.tsx       # Default screen to switch between System, Light, and Dark mode
│   └── components/
│       └── ThemeOptionCard.tsx      # Restyle card with active checkmark
│
├── qr-code/
│   ├── screens/
│   │   └── index.tsx                # Main QR scanner/generator screen
│   ├── components/
│   │   ├── QrCameraOverlay.tsx
│   │   └── QrCodeViewer.tsx
│   └── hooks/
│       └── useQrScanner.ts
│
├── transactions/
│   ├── screens/
│   │   ├── TransactionHistoryScreen.tsx
│   │   └── TransactionDetailScreen.tsx
│   └── components/
│       └── TransactionCard.tsx
│
└── profile/
    ├── screens/
    │   └── ProfileScreen.tsx
    └── components/
        └── UserAvatarCard.tsx
```

---

## 2. Default Settings & Theme Switcher Screen (`src/features/settings/screens/SettingsScreen.tsx`)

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
        {/* Header */}
        <Box marginBottom="l">
          <Text variant="header">Settings</Text>
          <Text variant="caption" marginTop="xs">
            Customize application appearance and preferences
          </Text>
        </Box>

        {/* Appearance Section */}
        <Box marginBottom="xl">
          <Text variant="subheader" marginBottom="m">
            Appearance
          </Text>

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
                      <Box
                        backgroundColor="primary"
                        borderRadius="full"
                        padding="xs"
                      >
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

---

## 3. Connecting to `src/app/` Routes

```tsx
// src/app/(tabs)/profile.tsx
import React from 'react';
import SettingsScreen from '@/features/settings/screens/SettingsScreen';

export default function ProfileRoute() {
  return <SettingsScreen />;
}
```
