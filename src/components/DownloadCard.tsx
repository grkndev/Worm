import { ColorScheme } from "@/constants/themes";
import { useColors } from "@/store/theme-context";
import { formatBytes, formatDate } from "@/utils/format";
import { CompletedDownload } from "@/store";
import { Share2, Trash2 } from "lucide-react-native";
import { useRouter } from "expo-router";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import React, { useMemo, useRef } from "react";
import {
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

const TYPE_LABEL = {
  video: "VIDEO",
  audio: "AUDIO",
} as const;


type Props = {
  item: CompletedDownload;
  isFirst: boolean;
  isLast: boolean;
  onDelete: () => void;
};

function DeleteAction({
  prog,
  onDelete,
}: {
  prog: SharedValue<number>;
  onDelete: () => void;
}) {
  const C = useColors();
  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(prog.value, [0, 0.5], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(prog.value, [0, 1], [0.85, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <Animated.View
      style={[
        { justifyContent: "center", alignItems: "flex-end", paddingHorizontal: 8, backgroundColor: C.error, minWidth: 80 },
        animStyle,
      ]}
    >
      <Pressable
        style={{ alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 12 }}
        onPress={onDelete}
        accessibilityLabel="Delete"
        accessibilityRole="button"
      >
        <Trash2 size={20} color={C.onError} strokeWidth={2} />
        <Text style={{ fontFamily: "Poppins_600SemiBold", fontSize: 11, color: C.onError }}>Delete</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function DownloadCard({ item, isFirst, isLast, onDelete }: Props) {
  const C = useColors();
  const styles = useMemo(() => makeStyles(C), [C]);
  const TYPE_COLOR = { video: C.primaryContainer, audio: C.secondaryContainer };
  const TYPE_TEXT_COLOR = { video: C.onPrimaryContainer, audio: C.onSecondaryContainer };
  const router = useRouter();
  const swipeRef = useRef<any>(null);

  const topRadius = isFirst ? 28 : 12;
  const bottomRadius = isLast ? 28 : 12;

  const saveLabel = item.savedToGallery
    ? item.type === "video"
      ? " · Gallery"
      : " · Downloads"
    : item.localPath
      ? " · Device"
      : "";

  const handlePress = () => {
    if (item.localPath) {
      router.push({ pathname: "/player", params: { jobId: item.jobId } } as any);
    } else {
      Share.share({ message: item.title, title: item.fileName });
    }
  };

  const handleShare = () => {
    Share.share({ message: item.title, title: item.fileName });
  };

  const handleDelete = () => {
    swipeRef.current?.close();
    onDelete();
  };

  const renderRightActions = (
    prog: SharedValue<number>,
    _drag: SharedValue<number>,
  ) => {
    return <DeleteAction prog={prog} onDelete={handleDelete} />;
  };

  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      friction={2}
      rightThreshold={40}
      renderRightActions={renderRightActions}
      containerStyle={{
        borderRadius: 0,
        ...(isFirst && { borderTopLeftRadius: topRadius, borderTopRightRadius: topRadius }),
        ...(isLast && { borderBottomLeftRadius: bottomRadius, borderBottomRightRadius: bottomRadius }),
        overflow: "hidden",
      }}
    >
      <Pressable
        onPress={handlePress}
        style={[
          styles.card,
          {
            borderTopLeftRadius: topRadius,
            borderTopRightRadius: topRadius,
            borderBottomLeftRadius: bottomRadius,
            borderBottomRightRadius: bottomRadius,
          },
        ]}
      >
        {/* Thumbnail */}
        {item.thumbnail ? (
          <Image
            source={{ uri: item.thumbnail }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.thumbnail,
              {
                backgroundColor: TYPE_COLOR[item.type],
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
          >
            <Text style={[styles.typeBadge, { color: TYPE_TEXT_COLOR[item.type] }]}>{TYPE_LABEL[item.type]}</Text>
          </View>
        )}

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
            {item.title}
          </Text>
          <Text style={styles.meta}>
            {`${formatBytes(item.fileSizeBytes)}  ·  ${formatDate(item.savedAt)}`}
            {saveLabel}
          </Text>
        </View>

        {/* Share button */}
        <Pressable
          onPress={handleShare}
          hitSlop={12}
          accessibilityLabel="Share"
          accessibilityRole="button"
          style={styles.shareBtn}
        >
          <Share2 size={18} color={C.accent} strokeWidth={2} />
        </Pressable>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

function makeStyles(C: ColorScheme) {
  return StyleSheet.create({
    card: {
      backgroundColor: C.cardBg,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      paddingHorizontal: 12,
      gap: 12,
    },
    thumbnail: {
      width: 64,
      height: 64,
      borderRadius: 16,
    },
    typeBadge: {
      fontFamily: "Poppins_600SemiBold",
      fontSize: 10,
      letterSpacing: 0.5,
    },
    info: {
      flex: 1,
      gap: 4,
    },
    title: {
      fontFamily: "Poppins_600SemiBold",
      fontSize: 14,
      color: C.textPrimary,
      lineHeight: 20,
    },
    meta: {
      fontFamily: "Poppins_400Regular",
      fontSize: 11,
      color: C.textSecondary,
      lineHeight: 16,
    },
    shareBtn: {
      padding: 6,
      borderRadius: 10,
      backgroundColor: C.inputBg,
    },
  });
}
