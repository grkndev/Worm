import TabBarComponent from "@/components/TabBar/tabbar";
import "@/global.css";
import { StoreProvider } from "@/store";
import {
  Poppins_100Thin,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Tabs } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { useColorScheme } from "react-native";

SplashScreen.preventAutoHideAsync();
export default function TabLayout() {
  const colorScheme = useColorScheme();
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
    <StoreProvider>
      <ThemeProvider
        value={
          DefaultTheme //colorScheme === "dark" ? DarkTheme : DefaultTheme
        }
      >
      <StatusBar style="inverted" />
      <Tabs
        tabBar={(props) => <TabBarComponent {...props} />}
        screenOptions={{ headerShown: false, animation: "shift", sceneStyle: { backgroundColor: "#FFFFFF" } }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="downloads" />
      </Tabs>
      </ThemeProvider>
    </StoreProvider>
  );
}
