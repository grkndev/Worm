import React from "react";
import {
  Host,
  Icon,
  Text as JCText,
} from "@expo/ui/jetpack-compose";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Format, InspectResult } from "@/services/api";

const C = {
  bg: "#FFFFFF",
  overlay: "rgba(0,0,0,0.5)",
  cardBg: "#F4EDFF",
  inputBg: "#E8DEF8",
  accent: "#6750A4",
  accentLight: "#D0BCFF",
  textPrimary: "#1D1B20",
  textSecondary: "#49454F",
  presetBg: "#EDE7F6",
  divider: "#CAC4D0",
};

function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function deduplicateByHeight(formats: Format[]): Format[] {
  const map = new Map<number, Format>();
  for (const f of formats) {
    if (f.height === null || f.height === undefined) continue;
    const existing = map.get(f.height);
    const score = (fmt: Format) =>
      (fmt.fileSizeBytes ?? 0) + (fmt.ext === "mp4" ? 1_000_000 : 0);
    if (!existing || score(f) > score(existing)) {
      map.set(f.height, f);
    }
  }
  return Array.from(map.values()).sort((a, b) => (b.height ?? 0) - (a.height ?? 0));
}

type Props = {
  visible: boolean;
  result: InspectResult | null;
  onSelect: (formatId: string, outputExt?: string) => void;
  onClose: () => void;
};

function findBestAudioId(formats: Format[]): string {
  const audioOnly = formats.filter((f) => !f.hasVideo && f.hasAudio);
  const m4a = audioOnly
    .filter((f) => f.ext === "m4a")
    .sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  if (m4a.length > 0) return m4a[0].formatId;
  const best = audioOnly.sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  return best[0]?.formatId ?? "bestaudio";
}

function buildVideoFormatId(format: Format, allFormats: Format[]): string {
  if (format.hasAudio) return format.formatId;
  const audioId = findBestAudioId(allFormats);
  return `${format.formatId}+${audioId}`;
}

export default function FormatPicker({ visible, result, onSelect, onClose }: Props) {
  if (!result) return null;

  const videoFormats = deduplicateByHeight(
    result.formats.filter(
      (f) => f.hasVideo && f.height !== null && (f.height ?? 0) >= 480,
    ),
  );

  const handleBestAll = () => {
    const mp4Formats = videoFormats.filter((f) => f.ext === "mp4");
    const bestFormat = mp4Formats[0] ?? videoFormats[0];
    const formatId = bestFormat
      ? buildVideoFormatId(bestFormat, result.formats)
      : "best-video";
    onSelect(formatId, "mp4");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={{
            backgroundColor: C.bg,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            maxHeight: "85%",
          }}
        >
          {/* Handle */}
          <View
            style={{
              width: 32,
              height: 4,
              borderRadius: 2,
              backgroundColor: C.divider,
              alignSelf: "center",
              marginTop: 12,
              marginBottom: 16,
            }}
          />

          {/* Video info */}
          <View
            style={{
              flexDirection: "row",
              gap: 12,
              paddingHorizontal: 20,
              marginBottom: 16,
            }}
          >
            {result.thumbnail ? (
              <Image
                source={{ uri: result.thumbnail }}
                style={{ width: 100, height: 64, borderRadius: 12 }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: 100,
                  height: 64,
                  borderRadius: 12,
                  backgroundColor: C.inputBg,
                }}
              />
            )}
            <View style={{ flex: 1, justifyContent: "center", gap: 4 }}>
              <Text
                numberOfLines={2}
                style={{
                  fontFamily: "Poppins_600SemiBold",
                  fontSize: 13,
                  color: C.textPrimary,
                  lineHeight: 18,
                }}
              >
                {result.title}
              </Text>
              <Text
                style={{
                  fontFamily: "Poppins_400Regular",
                  fontSize: 12,
                  color: C.textSecondary,
                }}
              >
                {result.uploader} · {formatDuration(result.duration)}
              </Text>
            </View>
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: C.divider,
              marginHorizontal: 20,
              marginBottom: 16,
            }}
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 20 }}
          >
            {/* Preset Buttons */}
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
              <PresetCard
                title="Best All"
                description="En yüksek kalite · mp4"
                icon={require("@/assets/hd.xml")}
                color="#D0BCFF"
                onPress={handleBestAll}
              />
              <PresetCard
                title="Only Audio"
                description="En iyi ses kalitesi · mp3"
                icon={require("@/assets/volume.xml")}
                color="#B3C8F5"
                onPress={() => onSelect("best-audio", "mp3")}
              />
            </View>

            {/* Format list */}
            {videoFormats.length > 0 && (
              <>
                <Text
                  style={{
                    fontFamily: "Poppins_600SemiBold",
                    fontSize: 12,
                    color: C.textSecondary,
                    marginBottom: 8,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  Formatlar
                </Text>
                {videoFormats.map((fmt, i) => (
                  <VideoFormatRow
                    key={fmt.formatId}
                    format={fmt}
                    isFirst={i === 0}
                    isLast={i === videoFormats.length - 1}
                    onSelect={() => onSelect(buildVideoFormatId(fmt, result.formats), "mp4")}
                  />
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function PresetCard({
  title,
  description,
  icon,
  color,
  onPress,
}: {
  title: string;
  description: string;
  icon: number;
  color: string;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: pressed ? C.accentLight : color,
        borderRadius: 20,
        padding: 16,
      })}
    >
      {/* Title row */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: 16,
            color: C.textPrimary,
          }}
        >
          {title}
        </Text>
        <Host matchContents colorScheme="light">
          <Icon source={icon} size={26} tint={C.textPrimary} />
        </Host>
      </View>
      {/* Description */}
      <Text
        style={{
          fontFamily: "Poppins_400Regular",
          fontSize: 12,
          color: C.textSecondary,
        }}
      >
        {description}
      </Text>
    </Pressable>
    </View>
  );
}

function VideoFormatRow({
  format,
  isFirst,
  isLast,
  onSelect,
}: {
  format: Format;
  isFirst: boolean;
  isLast: boolean;
  onSelect: () => void;
}) {
  const topRadius = isFirst ? 28 : 12;
  const bottomRadius = isLast ? 28 : 12;

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => ({
        backgroundColor: pressed ? C.accentLight : C.cardBg,
        borderTopLeftRadius: topRadius,
        borderTopRightRadius: topRadius,
        borderBottomLeftRadius: bottomRadius,
        borderBottomRightRadius: bottomRadius,
        marginBottom: 3,
        paddingHorizontal: 20,
        paddingVertical: 16,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: 15,
            color: C.textPrimary,
          }}
        >
          {format.height}p
        </Text>
        <Text
          style={{
            fontFamily: "Poppins_400Regular",
            fontSize: 13,
            color: C.textSecondary,
          }}
        >
          {format.fileSizeBytes ? `~${formatBytes(format.fileSizeBytes)}` : "mp4"}
        </Text>
      </View>
    </Pressable>
  );
}
