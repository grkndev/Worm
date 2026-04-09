import React from "react";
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
  // Prefer m4a (AAC) — best compatibility with mp4 container, no transcoding needed
  const m4a = audioOnly
    .filter((f) => f.ext === "m4a")
    .sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  if (m4a.length > 0) return m4a[0].formatId;
  // Fall back to highest bitrate audio
  const best = audioOnly.sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  return best[0]?.formatId ?? "bestaudio";
}

function buildVideoFormatId(format: Format, allFormats: Format[]): string {
  // Combined format (already has audio) — no merge needed
  if (format.hasAudio) return format.formatId;
  // Video-only DASH stream — pair with explicit best audio ID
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

  // DEBUG — remove after confirming format selection works
  console.log("[FormatPicker] all formats:", result.formats.map(f => ({
    id: f.formatId, ext: f.ext, height: f.height, hasVideo: f.hasVideo, hasAudio: f.hasAudio
  })));
  console.log("[FormatPicker] videoFormats ≥480p:", videoFormats.map(f => ({
    id: f.formatId, ext: f.ext, height: f.height, hasAudio: f.hasAudio
  })));

  const handleBestAll = () => {
    // Prefer mp4 video formats — avoids cross-container merging (webm+m4a→mp4)
    // which requires backend to pass --merge-output-format correctly.
    // mp4 video + m4a audio → simple remux, no transcoding needed.
    const mp4Formats = videoFormats.filter((f) => f.ext === "mp4");
    const bestFormat = mp4Formats[0] ?? videoFormats[0];
    const formatId = bestFormat
      ? buildVideoFormatId(bestFormat, result.formats)
      : "best-video";
    console.log("[FormatPicker] handleBestAll →", formatId);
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
            {/* Action Buttons */}
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
              <Pressable
                onPress={handleBestAll}
                style={({ pressed }) => ({
                  flex: 1,
                  backgroundColor: pressed ? C.accentLight : C.presetBg,
                  borderRadius: 16,
                  padding: 14,
                  alignItems: "center",
                  gap: 4,
                })}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_600SemiBold",
                    fontSize: 14,
                    color: C.accent,
                  }}
                >
                  Best All
                </Text>
                <Text
                  style={{
                    fontFamily: "Poppins_400Regular",
                    fontSize: 11,
                    color: C.textSecondary,
                  }}
                >
                  En yüksek kalite · mp4
                </Text>
              </Pressable>
              <Pressable
                onPress={() => onSelect("best-audio", "mp3")}
                style={({ pressed }) => ({
                  flex: 1,
                  backgroundColor: pressed ? C.accentLight : C.presetBg,
                  borderRadius: 16,
                  padding: 14,
                  alignItems: "center",
                  gap: 4,
                })}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_600SemiBold",
                    fontSize: 14,
                    color: C.accent,
                  }}
                >
                  Only Audio
                </Text>
                <Text
                  style={{
                    fontFamily: "Poppins_400Regular",
                    fontSize: 11,
                    color: C.textSecondary,
                  }}
                >
                  En iyi ses kalitesi · mp3
                </Text>
              </Pressable>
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
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => ({
        backgroundColor: pressed ? C.accentLight : C.cardBg,
        borderTopLeftRadius: isFirst ? 16 : 6,
        borderTopRightRadius: isFirst ? 16 : 6,
        borderBottomLeftRadius: isLast ? 16 : 6,
        borderBottomRightRadius: isLast ? 16 : 6,
        marginBottom: 2,
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      })}
    >
      <Text
        style={{
          fontFamily: "Poppins_600SemiBold",
          fontSize: 14,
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
    </Pressable>
  );
}
