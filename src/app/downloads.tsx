import {
  Column,
  FilledTonalIconButton,
  Host,
  Icon,
  LazyColumn,
  Row,
  Shape,
  Spacer,
  Surface,
  Text as JCText,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const C = {
  bg: "#FFFFFF",
  cardBg: "#F4EDFF",
  thumb: "#D0BCFF",
  thumbAlt: "#C4B8F0",
  deleteBtn: "#D0BCFF",
  shareBtn: "#E8DEF8",
  textPrimary: "#1D1B20",
  textSecondary: "#49454F",
  divider: "#CAC4D0",
  iconFg: "#1D192B",
};

type DownloadedItem = {
  id: string;
  filename: string;
  sizeMb: number;
  type: "video" | "audio" | "image" | "document";
  downloadedAt: string;
};

const mockDownloaded: DownloadedItem[] = [
  { id: "1", filename: "Sunset_4K.mp4",       sizeMb: 312,  type: "video",    downloadedAt: "Today, 14:32" },
  { id: "2", filename: "Podcast_Ep42.mp3",    sizeMb: 48,   type: "audio",    downloadedAt: "Today, 11:05" },
  { id: "3", filename: "Photo_Album.zip",     sizeMb: 74,   type: "document", downloadedAt: "Yesterday" },
  { id: "4", filename: "Tutorial_React.mp4",  sizeMb: 198,  type: "video",    downloadedAt: "Yesterday" },
  { id: "5", filename: "Song_Cover.jpg",      sizeMb: 3,    type: "image",    downloadedAt: "Apr 6" },
  { id: "6", filename: "Lecture_Notes.pdf",   sizeMb: 8,    type: "document", downloadedAt: "Apr 6" },
];

const TYPE_LABEL: Record<DownloadedItem["type"], string> = {
  video: "VIDEO",
  audio: "AUDIO",
  image: "IMAGE",
  document: "DOC",
};

const TYPE_COLOR: Record<DownloadedItem["type"], string> = {
  video: "#B39DDB",
  audio: "#9FA8DA",
  image: "#80DEEA",
  document: "#A5D6A7",
};

function formatSize(mb: number): string {
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`;
}

export default function Downloads() {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>

      {/* ── Page Title ───────────────────────────────── */}
      <Text
        style={{
          fontFamily: "Poppins_600SemiBold",
          fontSize: 28,
          color: C.textPrimary,
          marginTop: 20,
          marginHorizontal: 20,
        }}
      >
        Downloads
      </Text>

      {/* ── Section Header ───────────────────────────── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 20,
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
          {mockDownloaded.length} Files
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />
      </View>

      {/* ── Downloads List ───────────────────────────── */}
      <Host colorScheme="light" style={{ flex: 1 }}>
        {mockDownloaded.length === 0 ? (
          <Column
            verticalArrangement="center"
            horizontalAlignment="center"
            modifiers={[fillMaxSize(), paddingAll(32)]}
          >
            <Surface
              color="#E8DEF8"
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
                  tint={C.iconFg}
                />
              </Column>
            </Surface>

            <Spacer modifiers={[size(0, 16)]} />

            <JCText
              color={C.textPrimary}
              style={{ typography: "titleMedium", textAlign: "center" }}
            >
              No downloads yet
            </JCText>

            <Spacer modifiers={[size(0, 6)]} />

            <JCText
              color={C.textSecondary}
              style={{ typography: "bodySmall", textAlign: "center" }}
            >
              Your completed downloads will appear here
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
            {mockDownloaded.map((item, index) => {
              const isFirst = index === 0;
              const isLast = index === mockDownloaded.length - 1;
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
                    {/* File type thumbnail */}
                    <Surface
                      color={TYPE_COLOR[item.type]}
                      shape={Shape.RoundedCorner({
                        cornerRadii: {
                          topStart: 16,
                          topEnd: 16,
                          bottomStart: 16,
                          bottomEnd: 16,
                        },
                      })}
                      modifiers={[size(64, 64)]}
                    >
                      <Column
                        verticalArrangement="center"
                        horizontalAlignment="center"
                        modifiers={[fillMaxSize()]}
                      >
                        <JCText
                          color="#FFFFFF"
                          style={{ typography: "labelSmall" }}
                        >
                          {TYPE_LABEL[item.type]}
                        </JCText>
                      </Column>
                    </Surface>

                    {/* File info */}
                    <Column
                      verticalArrangement={{ spacedBy: 3 }}
                      modifiers={[weight(1)]}
                    >
                      <JCText
                        maxLines={1}
                        overflow="ellipsis"
                        color={C.textPrimary}
                        style={{ typography: "bodyMedium" }}
                      >
                        {item.filename}
                      </JCText>
                      <JCText
                        color={C.textSecondary}
                        style={{ typography: "bodySmall" }}
                      >
                        {`${formatSize(item.sizeMb)}  ·  ${item.downloadedAt}`}
                      </JCText>
                    </Column>

                    {/* Delete */}
                    <FilledTonalIconButton
                      onClick={() => {}}
                      colors={{
                        containerColor: C.deleteBtn,
                        contentColor: C.iconFg,
                      }}
                    >
                      <Icon
                        source={require("@/assets/close.xml")}
                        size={16}
                        tint={C.iconFg}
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
