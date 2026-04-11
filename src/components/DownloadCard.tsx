import { C } from "@/constants/colors";
import { formatBytes, formatDate } from "@/utils/format";
import { CompletedDownload } from "@/store";
import {
  Column,
  FilledTonalIconButton,
  Icon,
  Text as JCText,
  Row,
  Shape,
  Surface,
} from "@expo/ui/jetpack-compose";
import {
  clickable,
  fillMaxSize,
  fillMaxWidth,
  padding,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React from "react";
import { Image } from "react-native";

const TYPE_LABEL = {
  video: "VIDEO",
  audio: "AUDIO",
  image: "IMAGE",
  document: "DOC",
} as const;

const TYPE_COLOR = {
  video: "#B39DDB",
  audio: "#9FA8DA",
  image: "#80DEEA",
  document: "#A5D6A7",
} as const;

type Props = {
  item: CompletedDownload;
  isFirst: boolean;
  isLast: boolean;
  onDelete: () => void;
  onShare: () => void;
};

export default function DownloadCard({ item, isFirst, isLast, onDelete, onShare }: Props) {
  const topRadius = isFirst ? 28 : 12;
  const bottomRadius = isLast ? 28 : 12;

  const saveLabel = item.savedToGallery
    ? item.type === "video" || item.type === "image"
      ? "  · Added to gallery"
      : "  · Saved to Downloads"
    : item.localPath
      ? "  · Saved to device"
      : "";

  return (
    <Surface
      color={C.cardBg}
      shape={Shape.RoundedCorner({
        cornerRadii: {
          topStart: topRadius,
          topEnd: topRadius,
          bottomStart: bottomRadius,
          bottomEnd: bottomRadius,
        },
      })}
      modifiers={[fillMaxWidth(), clickable(onShare)]}
    >
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth(), padding(10, 12, 10, 12)]}
      >
        {item.thumbnail ? (
          <Image
            source={{ uri: item.thumbnail }}
            style={{ width: 64, height: 64, borderRadius: 16 }}
            resizeMode="cover"
          />
        ) : (
          <Surface
            color={TYPE_COLOR[item.type]}
            shape={Shape.RoundedCorner({
              cornerRadii: { topStart: 16, topEnd: 16, bottomStart: 16, bottomEnd: 16 },
            })}
            modifiers={[size(64, 64)]}
          >
            <Column
              verticalArrangement="center"
              horizontalAlignment="center"
              modifiers={[fillMaxSize()]}
            >
              <JCText color="#FFFFFF" style={{ typography: "labelSmall" }}>
                {TYPE_LABEL[item.type]}
              </JCText>
            </Column>
          </Surface>
        )}

        <Column verticalArrangement={{ spacedBy: 3 }} modifiers={[weight(1)]}>
          <JCText
            maxLines={1}
            overflow="ellipsis"
            color={C.textPrimary}
            style={{ typography: "bodyMedium" }}
          >
            {item.title}
          </JCText>
          <JCText color={C.textSecondary} style={{ typography: "bodySmall" }}>
            {`${formatBytes(item.fileSizeBytes)}  ·  ${formatDate(item.savedAt)}`}
            {saveLabel}
          </JCText>
        </Column>

        <FilledTonalIconButton
          onClick={onDelete}
          colors={{ containerColor: C.accentLight, contentColor: C.iconFg }}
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
}
