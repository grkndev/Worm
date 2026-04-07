import React from "react";
import { Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Home() {
  const { top, left } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top, paddingHorizontal: left }}>
      <Image source={require("@/assets/worm.png")} resizeMode="contain" />
    </View>
  );
}
