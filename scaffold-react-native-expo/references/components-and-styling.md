# Components & Multi-Mode Styling Architecture Reference

This reference details the styling architecture for React Native Expo applications, covering the **Styling Mode Selection Protocol**, shared design tokens, universal theme rules, and links to full reference implementations for all supported styling engines.

---

## 1. The Styling Mode Selection Protocol

When scaffolding a React Native Expo application, the AI agent **MUST NOT assume a single styling library**. Unless the user has already explicitly declared their styling choice in their prompt, the agent MUST ask the user to select one of the 4 supported styling modes.

### Recommended Clarification Prompt / Question:
```text
Which styling mode would you like to use for your React Native Expo application?

1. Shopify Restyle (@shopify/restyle) [Recommended for Type Safety]
   - Type-safe, variant-driven design tokens (Box, Text, useTheme)
   - Ideal for strict enterprise design systems

2. React Native Default (StyleSheet.create) [Recommended for Zero Dependencies]
   - Built-in React Native StyleSheet with centralized design tokens & useTheme()
   - Ideal for lightweight apps with no external styling dependencies

3. NativeWind (Tailwind CSS) [Recommended for Rapid Prototyping]
   - Utility-first Tailwind CSS classes (className) with dark: variants
   - Ideal for web-to-mobile developers and fast UI iterations

4. React Native Unistyles (react-native-unistyles) [Recommended for Performance]
   - C++ powered dynamic stylesheet engine with zero re-renders & responsive breakpoints
   - Ideal for high-performance apps with dynamic theme transitions
```

---

## 2. Styling Modes Comparison Matrix

| Styling Mode | Package Dependency | Type Safety | Theme Switcher | Best Use Case | Reference Document |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Shopify Restyle** | `@shopify/restyle` | Full (Props & Variants) | Built-in `ThemeProvider` | Enterprise design systems, strict prop constraints | [styling-restyle.md](./styling-restyle.md) |
| **Default `StyleSheet`** | None (Built-in) | Full (Tokens & Hooks) | Zustand `useThemeStore` | Clean vanilla React Native, zero extra dependencies | [styling-stylesheet.md](./styling-stylesheet.md) |
| **NativeWind** | `nativewind`, `tailwindcss` | Class autocomplete | NativeWind `colorScheme` | Web developers, utility-first rapid prototyping | [styling-nativewind.md](./styling-nativewind.md) |
| **Unistyles** | `react-native-unistyles` | Full (Themes & Breakpoints)| `UnistylesRuntime` | High performance, zero re-renders, dynamic breakpoints | [styling-unistyles.md](./styling-unistyles.md) |

---

## 3. Universal Non-Negotiable Styling Principles

Regardless of the styling mode selected, every scaffolded project must obey these rules:

1. **Centralized Design Tokens**:
   - Color palettes, spacing scales, border radii, and typography definitions must live in `src/constants/theme.ts` (or `src/constants/unistyles.ts` for Unistyles).
   - Never hardcode raw hex values (e.g. `#0D9488`) inside feature screens.
2. **Multi-Theme Support (System, Light, Dark)**:
   - All styling modes must support automatic OS detection (`Appearance.addChangeListener`), explicit user override (`system | light | dark`), and local persistence via `expo-secure-store`.
3. **Dedicated Theme Settings Screen**:
   - Always scaffold `src/features/settings/screens/SettingsScreen.tsx` allowing users to switch between System, Light, and Dark mode.
4. **Strict Safe Area Handling (`react-native-safe-area-context`)**:
   - ALWAYS import `SafeAreaProvider`, `SafeAreaView`, or `useSafeAreaInsets` from `react-native-safe-area-context`.
   - NEVER import `SafeAreaView` from `react-native` (legacy, iOS-only, lacks dynamic Android insets).
5. **Component Contract Uniformity**:
   - The core reusable components (`Button`, `CustomTabBar`, `Input`, `Card`, `Modal`) must expose the same public props API across all styling modes:
     * `Button`: `label`, `onPress`, `variant` (`'primary' | 'secondary' | 'outline'`), `isLoading`, `disabled`.
     * `CustomTabBar`: Bottom navigation tabs with dynamic active/inactive theme colors and Lucide icons.

---

## 4. Shared Universal Palette & Tokens

All 4 styling modes draw from this standard token foundation:

```typescript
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
};

export const borderRadii = {
  none: 0,
  s: 6,
  m: 12,
  l: 16,
  xl: 24,
  full: 9999,
};
```

---

## 5. Mode-Specific Implementation Guides

For complete, copy-pasteable implementations of `src/constants/theme.ts`, `Button.tsx`, `CustomTabBar.tsx`, `_layout.tsx`, and `SettingsScreen.tsx`, consult:

- 📘 **[Shopify Restyle Reference](./styling-restyle.md)**
- 📗 **[React Native Default StyleSheet Reference](./styling-stylesheet.md)**
- 📙 **[NativeWind (Tailwind CSS) Reference](./styling-nativewind.md)**
- 📕 **[React Native Unistyles Reference](./styling-unistyles.md)**
