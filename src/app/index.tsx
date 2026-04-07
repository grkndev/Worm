import { Host, LinearWavyProgressIndicator } from "@expo/ui/jetpack-compose";
import { SendHorizontal, XIcon } from "lucide-react-native";
import React from "react";
import { Image, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function Home() {
  const { top } = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: top }} className="px-2">
      <Image
        source={require("@/assets/worm.png")}
        resizeMode="contain"
        className="h-6 w-full mt-6"
      />

      <View className="mt-8 flex flex-col items-center gap-6">
        <View className="flex flex-row gap-1 mt-8">
          <TextInput
            className="bg-[#E8DEF8] flex-1 px-4  leading-none"
            placeholder="Enter URL"
            underlineColorAndroid={"transparent"}
            style={{
              borderTopLeftRadius: 99,
              borderBottomLeftRadius: 99,
              borderTopRightRadius: 16,
              borderBottomRightRadius: 16,
              fontFamily: "Poppins_400Regular",
            }}
          />
          <Pressable
            className="bg-[#E8DEF8] items-center justify-center px-6 py-4"
            style={{
              borderTopLeftRadius: 32,
              borderBottomLeftRadius: 32,
              borderTopRightRadius: 99,
              borderBottomRightRadius: 99,
            }}
          >
            <SendHorizontal />
          </Pressable>
        </View>
        <Text className="font-sans text-center max-w-xs">
          Download any content as any type from any sources
        </Text>
      </View>

      <View>
        <View className="flex flex-row items-center gap-2 mt-8">
          <Text className="leading-loose">In Progress</Text>
          <View className="h-px flex-1 bg-[#E8DEF8]" />
        </View>

        <View className="flex flex-row bg-[#F4EDFE] p-2 gap-2">
          <View className="bg-[#D0BCFD] aspect-video rounded-xl"></View>
          <View className="flex flex-col gap-2 flex-1">
            <View className="flex flex-row items-center justify-center w-full ">
              <View className="flex-1">
                <Text>Video Title.mp4</Text>
              </View>
              <View className="flex rounded-3xl px-4 py-2 bg-[#D0BCFD]">
                <XIcon size={18} />
              </View>
            </View>
            <View className="py-1 ">
              <Host matchContents>
                {/* <LinearProgressIndicator /> */}
                <LinearWavyProgressIndicator progress={0.35} />
              </Host>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
