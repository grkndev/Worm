import { ColorScheme } from "@/constants/themes";
import { useColors } from "@/store/theme-context";
import { useStore } from "@/store";
import { formatDuration } from "@/utils/format";
import { VideoView, useVideoPlayer } from "expo-video";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronDown, Pause, Play } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function PlayerScreen() {
  const C = useColors();
  const styles = useMemo(() => makeStyles(C), [C]);
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { completedDownloads } = useStore();

  const item = completedDownloads.find((d) => d.jobId === jobId);

  const isAudio = item?.type === "audio";
  const localPath = item?.localPath;

  const player = useVideoPlayer(localPath ?? null, (p) => {
    p.loop = false;
    p.play();
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const sub = player.addListener("playingChange", (event) => {
      setIsPlaying(event.isPlaying);
    });
    return () => sub.remove();
  }, [player]);

  useEffect(() => {
    const sub = player.addListener("timeUpdate", (event) => {
      setCurrentTime(event.currentTime);
    });
    return () => sub.remove();
  }, [player]);

  useEffect(() => {
    const sub = player.addListener("statusChange", (event) => {
      if (event.status === "readyToPlay" && player.duration) {
        setDuration(player.duration);
      }
    });
    return () => sub.remove();
  }, [player]);

  const togglePlay = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  const seekFraction = duration > 0 ? currentTime / duration : 0;

  if (!item || !localPath) {
    return (
      <View style={[styles.container, { paddingTop: top }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ChevronDown size={28} color={C.textPrimary} strokeWidth={2} />
        </Pressable>
        <View style={styles.notAvail}>
          <Text style={styles.notAvailText}>File not available</Text>
          <Text style={styles.notAvailSub}>
            This file may have been deleted from the device.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom + 24 }]}>
      {/* ── Back button ── */}
      <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
        <ChevronDown size={28} color={C.textPrimary} strokeWidth={2} />
      </Pressable>

      {/* ── Video / Audio visual ── */}
      {isAudio ? (
        <View style={styles.audioVisual}>
          {item.thumbnail ? (
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.audioCover}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.audioCover,
                { backgroundColor: C.inputBg, alignItems: "center", justifyContent: "center" },
              ]}
            >
              <Text style={{ fontSize: 48 }}>🎵</Text>
            </View>
          )}
        </View>
      ) : (
        <VideoView
          player={player}
          style={styles.videoView}
          contentFit="contain"
          nativeControls={false}
        />
      )}

      {/* ── Title ── */}
      <View style={styles.titleSection}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
      </View>

      {/* ── Seek bar ── */}
      <View style={styles.seekSection}>
        <SeekBar
          progress={seekFraction}
          onSeek={(fraction) => {
            player.currentTime = fraction * duration;
          }}
        />
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatDuration(Math.floor(currentTime))}</Text>
          <Text style={styles.timeText}>
            {duration > 0 ? formatDuration(Math.floor(duration)) : "--:--"}
          </Text>
        </View>
      </View>

      {/* ── Controls ── */}
      <View style={styles.controls}>
        <Pressable
          onPress={togglePlay}
          style={styles.playBtn}
          hitSlop={8}
        >
          {isPlaying ? (
            <Pause size={32} color={C.bg} fill={C.bg} strokeWidth={1.5} />
          ) : (
            <Play size={32} color={C.bg} fill={C.bg} strokeWidth={1.5} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

function SeekBar({
  progress,
  onSeek,
}: {
  progress: number;
  onSeek: (fraction: number) => void;
}) {
  const C = useColors();
  const styles = useMemo(() => makeStyles(C), [C]);
  const trackWidth = useRef(0);

  return (
    <Pressable
      style={styles.seekTrack}
      onLayout={(e) => {
        trackWidth.current = e.nativeEvent.layout.width;
      }}
      onPress={(e) => {
        const fraction = e.nativeEvent.locationX / trackWidth.current;
        onSeek(Math.max(0, Math.min(1, fraction)));
      }}
    >
      <View style={[styles.seekFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
      <View
        style={[
          styles.seekThumb,
          { left: `${Math.min(progress * 100, 100)}%` },
        ]}
      />
    </Pressable>
  );
}

function makeStyles(C: ColorScheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: C.bg,
    },
    backBtn: {
      marginHorizontal: 16,
      marginTop: 8,
      alignSelf: "flex-start",
      padding: 8,
      borderRadius: 999,
      backgroundColor: C.cardBg,
    },
    audioVisual: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 40,
    },
    audioCover: {
      width: SCREEN_WIDTH - 80,
      height: SCREEN_WIDTH - 80,
      borderRadius: 24,
    },
    videoView: {
      flex: 1,
      marginHorizontal: 0,
      backgroundColor: "#000",
    },
    titleSection: {
      paddingHorizontal: 24,
      marginTop: 20,
      marginBottom: 12,
    },
    title: {
      fontFamily: "Poppins_600SemiBold",
      fontSize: 18,
      color: C.textPrimary,
      lineHeight: 26,
    },
    seekSection: {
      paddingHorizontal: 24,
      gap: 8,
      marginBottom: 16,
    },
    seekTrack: {
      height: 4,
      backgroundColor: C.progressBg,
      borderRadius: 2,
      position: "relative",
      justifyContent: "center",
    },
    seekFill: {
      height: 4,
      backgroundColor: C.accent,
      borderRadius: 2,
    },
    seekThumb: {
      position: "absolute",
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: C.accent,
      top: -5,
      marginLeft: -7,
    },
    timeRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    timeText: {
      fontFamily: "Poppins_400Regular",
      fontSize: 12,
      color: C.textSecondary,
    },
    controls: {
      alignItems: "center",
      marginBottom: 16,
    },
    playBtn: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: C.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    notAvail: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 40,
      gap: 8,
    },
    notAvailText: {
      fontFamily: "Poppins_600SemiBold",
      fontSize: 18,
      color: C.textPrimary,
    },
    notAvailSub: {
      fontFamily: "Poppins_400Regular",
      fontSize: 13,
      color: C.textSecondary,
      textAlign: "center",
      lineHeight: 20,
    },
  });
}
