import { useColors } from "@/store/theme-context";
import { InspectResult } from "@/services/api";
import { formatBytes, formatDuration } from "@/utils/format";
import {
  Column,
  Host,
  Icon,
  Text as JCText,
  ModalBottomSheet,
  Row,
  Shape,
  Surface,
} from "@expo/ui/jetpack-compose";
import {
  clickable,
  fillMaxWidth,
  padding,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React from "react";
import { Image, View } from "react-native";
import { buildVideoFormatId, deduplicateByHeight } from "./utils";

const RADIUS_FULL = 28;
const RADIUS_SMALL = 12;

function cardRadius(isFirst: boolean, isLast: boolean) {
  const top = isFirst ? RADIUS_FULL : RADIUS_SMALL;
  const bottom = isLast ? RADIUS_FULL : RADIUS_SMALL;
  return Shape.RoundedCorner({
    cornerRadii: {
      topStart: top,
      topEnd: top,
      bottomStart: bottom,
      bottomEnd: bottom,
    },
  });
}

type Props = {
  visible: boolean;
  result: InspectResult | null;
  onSelect: (formatId: string, outputExt?: string) => void;
  onClose: () => void;
};

export default function FormatPicker({
  visible,
  result,
  onSelect,
  onClose,
}: Props) {
  const C = useColors();
  if (!visible || !result) return null;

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
    <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
      <ModalBottomSheet
        onDismissRequest={onClose}
        containerColor={C.bg}
        showDragHandle={true}
        skipPartiallyExpanded
      >
        {/* ── Video info ── */}
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth(), padding(20, 4, 20, 16)]}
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
          <Column verticalArrangement={{ spacedBy: 4 }} modifiers={[weight(1)]}>
            <JCText
              maxLines={2}
              overflow="ellipsis"
              color={C.textPrimary}
              style={{ typography: "bodyMedium" }}
            >
              {result.title}
            </JCText>
            <JCText color={C.textSecondary} style={{ typography: "bodySmall" }}>
              {result.uploader} · {formatDuration(result.duration)}
            </JCText>
          </Column>
        </Row>

        {/* ── Preset Buttons ── */}
        <Row
          horizontalArrangement={{ spacedBy: 10 }}
          modifiers={[fillMaxWidth(), padding(20, 0, 24, 0)]}
        >
          <Surface
            color={C.inputBg}
            shape={Shape.RoundedCorner({
              cornerRadii: {
                topStart: RADIUS_FULL,
                topEnd: RADIUS_FULL,
                bottomStart: RADIUS_FULL,
                bottomEnd: RADIUS_FULL,
              },
            })}
            modifiers={[weight(1), clickable(handleBestAll)]}
          >
            <Column modifiers={[padding(16, 16, 16, 16)]}>
              <Row
                verticalAlignment="center"
                horizontalArrangement="spaceBetween"
                modifiers={[fillMaxWidth(), padding(0, 0, 0, 10)]}
              >
                <JCText
                  color={C.textPrimary}
                  style={{ typography: "titleMedium" }}
                >
                  Best All
                </JCText>
                <Icon
                  source={require("@/assets/hd.xml")}
                  size={22}
                  tint={C.textPrimary}
                />
              </Row>
              <JCText
                color={C.textSecondary}
                style={{ typography: "bodySmall" }}
              >
                Best quality · mp4
              </JCText>
            </Column>
          </Surface>

          <Surface
            color={C.inputBg}
            shape={Shape.RoundedCorner({
              cornerRadii: {
                topStart: RADIUS_FULL,
                topEnd: RADIUS_FULL,
                bottomStart: RADIUS_FULL,
                bottomEnd: RADIUS_FULL,
              },
            })}
            modifiers={[
              weight(1),
              clickable(() => onSelect("best-audio", "mp3")),
            ]}
          >
            <Column modifiers={[padding(16, 16, 16, 16)]}>
              <Row
                verticalAlignment="center"
                horizontalArrangement="spaceBetween"
                modifiers={[fillMaxWidth(), padding(0, 0, 0, 10)]}
              >
                <JCText
                  color={C.textPrimary}
                  style={{ typography: "titleMedium" }}
                >
                  Only Audio
                </JCText>
                <Icon
                  source={require("@/assets/volume.xml")}
                  size={22}
                  tint={C.textPrimary}
                />
              </Row>
              <JCText
                color={C.textSecondary}
                style={{ typography: "bodySmall" }}
              >
                Best audio · mp3
              </JCText>
            </Column>
          </Surface>
        </Row>

        {/* ── Format List ── */}
        {videoFormats.length > 0 && (
          <Column
            verticalArrangement={{ spacedBy: 3 }}
            modifiers={[fillMaxWidth(), padding(20, 20, 20, 40)]}
          >
            <Row modifiers={[padding(0, 0, 0, 8)]}>
              <JCText
                color={C.textSecondary}
                style={{ typography: "labelSmall" }}
              >
                FORMATS
              </JCText>
            </Row>

            {videoFormats.map((fmt, i) => {
              const isFirst = i === 0;
              const isLast = i === videoFormats.length - 1;
              return (
                <Surface
                  key={fmt.formatId}
                  color={C.inputBg}
                  shape={cardRadius(isFirst, isLast)}
                  modifiers={[
                    fillMaxWidth(),
                    clickable(() =>
                      onSelect(buildVideoFormatId(fmt, result.formats), "mp4"),
                    ),
                  ]}
                >
                  <Row
                    verticalAlignment="center"
                    horizontalArrangement="spaceBetween"
                    modifiers={[fillMaxWidth(), padding(20, 14, 20, 14)]}
                  >
                    <JCText
                      color={C.textPrimary}
                      style={{ typography: "bodyLarge" }}
                    >
                      {fmt.height}p
                    </JCText>
                    <JCText
                      color={C.textSecondary}
                      style={{ typography: "bodyMedium" }}
                    >
                      {fmt.fileSizeBytes
                        ? `~${formatBytes(fmt.fileSizeBytes)}`
                        : "mp4"}
                    </JCText>
                  </Row>
                </Surface>
              );
            })}
          </Column>
        )}
      </ModalBottomSheet>
    </Host>
  );
}
