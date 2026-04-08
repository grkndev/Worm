import {
  Column,
  FilledTonalIconButton,
  Host,
  Icon,
  Text as JCText,
  LazyColumn,
  LinearWavyProgressIndicator,
  Row,
  Shape,
  Spacer,
  Surface,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React, { useState } from "react";
import { Image, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const C = {
  bg: "#FFFFFF",
  inputBg: "#E8DEF8",
  cardBg: "#F4EDFF",
  thumb: "#D0BCFF",
  progressFg: "#6750A4",
  progressBg: "#E8DEF8",
  cancelBg: "#D0BCFF",
  cancelFg: "#1D192B",
  textPrimary: "#1D1B20",
  textSecondary: "#49454F",
  sendIcon: "#1D192B",
  divider: "#CAC4D0",
};

type DownloadItem = {
  id: string;
  title: string;
  progress: number;
  downloadedMb: number;
  totalMb: number;
};

const mockDownloads: DownloadItem[] = [
  {
    id: "1",
    title: "Video Title.mp4",
    progress: 0.1,
    downloadedMb: 10,
    totalMb: 100,
  },
  {
    id: "2",
    title: "Video Title.mp4",
    progress: 0.35,
    downloadedMb: 35,
    totalMb: 100,
  },
  {
    id: "3",
    title: "Video Title.mp4",
    progress: 0.72,
    downloadedMb: 72,
    totalMb: 100,
  },
  {
    id: "4",
    title: "Video Title.mp4",
    progress: 0.5,
    downloadedMb: 256,
    totalMb: 512,
  },
];

export default function Home() {
  const { top, bottom } = useSafeAreaInsets();
  const [url, setUrl] = useState("");
  const [inputKey, setInputKey] = useState(0);

  const handleSubmit = () => {
    if (url.trim()) {
      setUrl("");
      setInputKey((k) => k + 1);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      {/* ── Logo ─────────────────────────────────────── */}
      <Image
        source={require("@/assets/worm.png")}
        resizeMode="contain"
        style={{ height: 24, width: "100%", marginTop: 16 }}
      />

      {/* ── URL Input ────────────────────────────────── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          marginTop: 32,
          marginHorizontal: 16,
        }}
      >
        <TextInput
          key={inputKey}
          value={url}
          onChangeText={setUrl}
          placeholder="Enter URL"
          placeholderTextColor={C.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          underlineColorAndroid="transparent"
          style={{
            flex: 1,
            height: 56,
            backgroundColor: C.inputBg,
            borderTopLeftRadius: 36,
            borderBottomLeftRadius: 36,
            borderTopRightRadius: 16,
            borderBottomRightRadius: 16,
            paddingHorizontal: 24,
            fontFamily: "Poppins_400Regular",
            fontSize: 14,
            color: C.textPrimary,
          }}
        />
        <Pressable
          onPress={handleSubmit}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View
            style={{
              backgroundColor: C.inputBg,
              borderTopLeftRadius: 16,
              borderBottomLeftRadius: 16,
              borderTopRightRadius: 36,
              borderBottomRightRadius: 36,
              width: 72,
              height: 56,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Host matchContents colorScheme="light">
              <Icon
                source={require("@/assets/send.xml")}
                size={20}
                tint={C.sendIcon}
              />
            </Host>
          </View>
        </Pressable>
      </View>

      {/* ── Subtitle ─────────────────────────────────── */}
      <Text
        style={{
          fontFamily: "Poppins_400Regular",
          fontSize: 14,
          color: "#000000",
          textAlign: "center",
          marginTop: 12,
          marginHorizontal: 32,
        }}
      >
        Download any content as any type{"\n"}from any sources
      </Text>

      {/* ── Section Header ───────────────────────────── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 24,
          marginHorizontal: 16,
          marginBottom: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: 14,
            color: C.textPrimary,
          }}
        >
          In Progress
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />
      </View>

      {/* ── Download List ────────────────────────────── */}
      <Host colorScheme="light" style={{ flex: 1 }}>
        {mockDownloads.length === 0 ? (
          <Column
            verticalArrangement="center"
            horizontalAlignment="center"
            modifiers={[fillMaxSize(), paddingAll(32)]}
          >
            <Surface
              color={C.inputBg}
              shape={Shape.Circle({})}
              modifiers={[size(72, 72)]}
            >
              <Column
                verticalArrangement="center"
                horizontalAlignment="center"
                modifiers={[fillMaxSize()]}
              >
                <Icon
                  source={require("@/assets/download.xml")}
                  size={32}
                  tint={C.cancelFg}
                />
              </Column>
            </Surface>

            <Spacer modifiers={[size(0, 16)]} />

            <JCText
              color={C.textPrimary}
              style={{ typography: "titleMedium", textAlign: "center" }}
            >
              No active downloads
            </JCText>

            <Spacer modifiers={[size(0, 6)]} />

            <JCText
              color={C.textSecondary}
              style={{ typography: "bodySmall", textAlign: "center" }}
            >
              Paste a URL above to start downloading
            </JCText>
          </Column>
        ) : (
          <LazyColumn
            verticalArrangement={{ spacedBy: 3 }}
            contentPadding={{
              start: 16,
              end: 16,
              top: 0,
              bottom: bottom + 96,
            }}
            modifiers={[fillMaxSize()]}
          >
            {mockDownloads.map((item, index) => {
              const isFirst = index === 0;
              const isLast = index === mockDownloads.length - 1;
              const topRadius = isFirst ? 28 : 12;
              const bottomRadius = isLast ? 28 : 12;
              return (
                <Surface
                  key={item.id}
                  color={C.cardBg}
                  shape={Shape.RoundedCorner({
                    cornerRadii: {
                      topStart: topRadius,
                      topEnd: topRadius,
                      bottomStart: bottomRadius,
                      bottomEnd: bottomRadius,
                    },
                  })}
                  modifiers={[fillMaxWidth()]}
                >
                  <Row
                    verticalAlignment="center"
                    horizontalArrangement={{ spacedBy: 12 }}
                    modifiers={[fillMaxWidth(), padding(10, 12, 10, 12)]}
                  >
                    {/* Thumbnail */}
                    <Surface
                      color={C.thumb}
                      shape={Shape.RoundedCorner({
                        cornerRadii: {
                          topStart: 16,
                          topEnd: 16,
                          bottomStart: 16,
                          bottomEnd: 16,
                        },
                      })}
                      modifiers={[size(114, 64)]}
                    />

                    {/* Title + Progress */}
                    <Column
                      verticalArrangement={{ spacedBy: 6 }}
                      modifiers={[weight(1)]}
                    >
                      <JCText
                        maxLines={1}
                        overflow="ellipsis"
                        color={C.textPrimary}
                        style={{ typography: "bodyMedium" }}
                      >
                        {item.title}
                      </JCText>
                      <JCText
                        color={C.textSecondary}
                        style={{ typography: "bodySmall" }}
                      >
                        {`${item.downloadedMb} MB / ${item.totalMb} MB`}
                      </JCText>
                      <LinearWavyProgressIndicator
                        progress={item.progress}
                        color={C.progressFg}
                        trackColor={C.progressBg}
                        modifiers={[fillMaxWidth()]}
                      />
                    </Column>

                    {/* Cancel */}
                    <FilledTonalIconButton
                      onClick={() => {}}
                      colors={{
                        containerColor: C.cancelBg,
                        contentColor: C.cancelFg,
                      }}
                    >
                      <Icon
                        source={require("@/assets/close.xml")}
                        size={16}
                        tint={C.cancelFg}
                      />
                    </FilledTonalIconButton>
                  </Row>
                </Surface>
              );
            })}
          </LazyColumn>
        )}
      </Host>
    </View>
  );
}
