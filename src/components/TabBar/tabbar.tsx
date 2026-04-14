import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useColors } from "@/store/theme-context";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Download, Home, Settings } from "lucide-react-native";

const ICONS: Record<string, (color: string) => React.ReactNode> = {
  index: (color) => <Home size={22} color={color} strokeWidth={2} />,
  downloads: (color) => <Download size={22} color={color} strokeWidth={2} />,
  settings: (color) => <Settings size={22} color={color} strokeWidth={2} />,
};

const LABELS: Record<string, string> = {
  index: "Home",
  downloads: "Downloads",
  settings: "Settings",
};

// Routes not in this set are hidden from the tab bar
const VISIBLE_ROUTES = new Set(Object.keys(ICONS));


interface TabItemProps {
  route: { key: string; name: string };
  isActive: boolean;
  onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ route, isActive, onPress }) => {
  const C = useColors();
  const scaleAnim = useRef(new Animated.Value(isActive ? 1 : 0.95)).current;
  const bgAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isActive ? 1 : 0.95,
      useNativeDriver: true,
      tension: 120,
      friction: 8,
    }).start();
  }, [isActive]);

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: isActive ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isActive]);

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", C.primary],
  });

  const iconColor = isActive ? C.onPrimary : C.onSurfaceVariant;
  const labelColor = isActive ? C.onPrimary : C.onSurfaceVariant;
  const icon = ICONS[route.name]?.(iconColor);
  const label = LABELS[route.name] ?? route.name;

  return (
    <Pressable onPress={onPress} style={styles.tabPressable}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Animated.View style={[styles.tabInner, { backgroundColor: bgColor }]}>
          {icon}
          <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const TabBarComponent: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const C = useColors();
  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: C.surfaceContainerHigh }]}>
        {state.routes
          .filter((r) => VISIBLE_ROUTES.has(r.name))
          .map((route) => {
            const globalIndex = state.routes.findIndex((r) => r.name === route.name);
            const isActive = state.index === globalIndex;
            return (
              <TabItem
                key={route.key}
                route={route}
                isActive={isActive}
                onPress={() => navigation.navigate(route.name)}
              />
            );
          })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 36 : 24,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  container: {
    width: "80%",
    flexDirection: "row",
    borderRadius: 999,
    padding: 4,
    gap: 2,
  },
  tabPressable: {
    flex: 1,
  },
  tabInner: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 2,
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.1,
    fontFamily: "Poppins_600SemiBold",
    lineHeight: 16,
  },
});

export default TabBarComponent;
