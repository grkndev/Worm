import TabBarComponent from "@/components/TabBar/tabbar";
import "@/global.css";
import { StoreProvider } from "@/store";
import { SettingsProvider } from "@/store/settings-context";
import { ThemeProvider as AppThemeProvider, useColors } from "@/store/theme-context";
import {
  Poppins_100Thin,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { Theme, ThemeProvider } from "@react-navigation/native";
import { Tabs } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import React, { useEffect, useMemo } from "react";

SplashScreen.preventAutoHideAsync();

// Inner wrapper — lives inside AppThemeProvider, so can call useColors()
function ThemedApp() {
  const C = useColors();

  const navTheme = useMemo<Theme>(() => ({
    dark: C.isDark,
    colors: {
      primary: C.primary,
      background: C.bg,
      card: C.surfaceContainer,
      text: C.textPrimary,
      border: C.outlineVariant,
      notification: C.primary,
    },
    fonts: {
      regular: { fontFamily: "Poppins_400Regular", fontWeight: "400" },
      medium: { fontFamily: "Poppins_600SemiBold", fontWeight: "600" },
      bold: { fontFamily: "Poppins_800ExtraBold", fontWeight: "800" },
      heavy: { fontFamily: "Poppins_800ExtraBold", fontWeight: "900" },
    },
  }), [C]);

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={C.isDark ? "light" : "dark"} />
      <Tabs
        tabBar={(props) => <TabBarComponent {...props} />}
        screenOptions={{
          headerShown: false,
          animation: "shift",
          sceneStyle: { backgroundColor: C.bg },
        }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="downloads" />
        <Tabs.Screen name="settings" />
        <Tabs.Screen name="player" options={{ href: null }} />
      </Tabs>
    </ThemeProvider>
  );
}

export default function TabLayout() {
  const [loaded, error] = useFonts({
    Poppins_100Thin,
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_800ExtraBold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        <AppThemeProvider>
          <StoreProvider>
            <ThemedApp />
          </StoreProvider>
        </AppThemeProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}
