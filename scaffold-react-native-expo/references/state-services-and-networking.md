# State, Services & Networking Reference

This reference details the networking layer (`src/services/`), state management (`src/hooks/`), the Theme Store supporting **System / Light / Dark mode** across all styling engines, SignalR real-time hubs, and local persistence.

---

## 1. Universal Theme Store (`src/hooks/useThemeStore.ts`)

Manages **System**, **Light**, and **Dark** theme modes with auto-detection of device appearance changes and local persistence via `expo-secure-store`. This store works across all styling modes:
- **Shopify Restyle**: Provides typed `theme` for `<ThemeProvider>`.
- **Default StyleSheet**: Powers the `useTheme()` hook and component re-renders.
- **NativeWind**: Triggers `setColorScheme(resolvedTheme)`.
- **Unistyles**: Calls `UnistylesRuntime.setTheme(mode)`.

```typescript
import { create } from 'zustand';
import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeState {
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  theme: Theme;
  isDarkMode: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  initializeTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  themeMode: 'system',
  resolvedTheme: 'light',
  theme: lightTheme,
  isDarkMode: false,

  initializeTheme: async () => {
    try {
      const savedMode = (await SecureStore.getItemAsync('app_theme_mode')) as ThemeMode | null;
      const mode: ThemeMode = savedMode || 'system';
      const systemScheme = Appearance.getColorScheme();
      const resolved: 'light' | 'dark' = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

      set({
        themeMode: mode,
        resolvedTheme: resolved,
        theme: resolved === 'dark' ? darkTheme : lightTheme,
        isDarkMode: resolved === 'dark',
      });

      // Automatically react when the OS switches between Light and Dark mode
      Appearance.addChangeListener(({ colorScheme }) => {
        if (get().themeMode === 'system') {
          const newResolved: 'light' | 'dark' = colorScheme === 'dark' ? 'dark' : 'light';
          set({
            resolvedTheme: newResolved,
            theme: newResolved === 'dark' ? darkTheme : lightTheme,
            isDarkMode: newResolved === 'dark',
          });
        }
      });
    } catch {
      set({ themeMode: 'system', resolvedTheme: 'light', theme: lightTheme, isDarkMode: false });
    }
  },

  setThemeMode: async (mode: ThemeMode) => {
    await SecureStore.setItemAsync('app_theme_mode', mode);
    const systemScheme = Appearance.getColorScheme();
    const resolved: 'light' | 'dark' = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

    set({
      themeMode: mode,
      resolvedTheme: resolved,
      theme: resolved === 'dark' ? darkTheme : lightTheme,
      isDarkMode: resolved === 'dark',
    });
  },
}));
```

---

## 2. API Client (`src/services/api/apiClient.ts`)

```typescript
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.yourdomain.com/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized / Token Refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('auth_token');
    }
    return Promise.reject(error);
  }
);
```

---

## 3. SignalR Hub Service (`src/services/hubs/notificationHub.ts`)

```typescript
import * as signalR from '@microsoft/signalr';
import * as SecureStore from 'expo-secure-store';

class NotificationHubService {
  private connection: signalR.HubConnection | null = null;

  public async connect(): Promise<void> {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      return;
    }

    const token = await SecureStore.getItemAsync('auth_token');
    const hubUrl = `${process.env.EXPO_PUBLIC_API_URL}/hubs/notifications`;

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => token || '',
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    await this.connection.start();
  }

  public on(eventName: string, callback: (...args: any[]) => void): void {
    this.connection?.on(eventName, callback);
  }

  public off(eventName: string): void {
    this.connection?.off(eventName);
  }

  public async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }
}

export const notificationHub = new NotificationHubService();
```

---

## 4. Zustand Global Auth Store (`src/hooks/useAuthStore.ts`)

```typescript
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { UserProfile } from '@/types/auth';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: UserProfile) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  initializeAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      const userData = await SecureStore.getItemAsync('user_profile');

      if (token && userData) {
        set({
          token,
          user: JSON.parse(userData),
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (token, user) => {
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('user_profile', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('user_profile');
    set({ token: null, user: null, isAuthenticated: false });
  },
}));
```
