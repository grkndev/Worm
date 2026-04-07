import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Download, Home } from "lucide-react-native";

const ICONS: Record<string, (color: string) => React.ReactNode> = {
  index: (color) => <Home size={24} color={color} strokeWidth={2} />,
  downloads: (color) => <Download size={24} color={color} strokeWidth={2} />,
};

const LABELS: Record<string, string> = {
  index: "Home",
  downloads: "Downloads",
};

const PURPLE_ACTIVE_BG = "#C4B0F0";
const PURPLE_CONTAINER = "#E4DAFF";
const ACTIVE_ICON_COLOR = "#1A0A3C";
const INACTIVE_ICON_COLOR = "#7B5EA7";
const ACTIVE_LABEL_COLOR = "#1A0A3C";
const INACTIVE_LABEL_COLOR = "#7B5EA7";

interface TabItemProps {
  route: { key: string; name: string };
  isActive: boolean;
  onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ route, isActive, onPress }) => {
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
    outputRange: ["transparent", PURPLE_ACTIVE_BG],
  });

  const iconColor = isActive ? ACTIVE_ICON_COLOR : INACTIVE_ICON_COLOR;
  const labelColor = isActive ? ACTIVE_LABEL_COLOR : INACTIVE_LABEL_COLOR;
  const icon = ICONS[route.name]?.(iconColor);
  const label = LABELS[route.name] ?? route.name;

  return (
    <Pressable onPress={onPress} style={styles.tabPressable}>
      {/* Outer node: scale (useNativeDriver: true) */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {/* Inner node: backgroundColor (useNativeDriver: false) — AYRI node */}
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
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {state.routes.map((route, index) => {
          const isActive = state.index === index;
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
    width: "55%",
    flexDirection: "row",
    backgroundColor: PURPLE_CONTAINER,
    borderRadius: 999,
    padding: 6,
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
    paddingHorizontal: 8,
    gap: 2,
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.1,
    fontFamily: "Poppins_600SemiBold",
    lineHeight: 18,
  },
});

export default TabBarComponent;
