import { C } from "@/constants/colors";
import { DownloadStage } from "@/services/api";
import { ActiveJob } from "@/store";
import {
  Column,
  FilledTonalIconButton,
  Icon,
  Text as JCText,
  LinearWavyProgressIndicator,
  Row,
  Shape,
  Surface,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxWidth,
  padding,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React, { useEffect, useRef, useState } from "react";
import { Image } from "react-native";

const STAGE_LABELS: Record<DownloadStage, string> = {
  waiting: "Bekleniyor...",
  video: "Video indiriliyor",
  audio: "Ses indiriliyor",
  merging: "Birleştiriliyor",
  saving: "Cihaza indiriliyor",
  done: "Tamamlandı",
};

type Props = {
  item: ActiveJob;
  isFirst: boolean;
  isLast: boolean;
  onCancel: () => void;
};

export default function DownloadItemCard({ item, isFirst, isLast, onCancel }: Props) {
  const topRadius = isFirst ? 28 : 12;
  const bottomRadius = isLast ? 28 : 12;

  const [displayProgress, setDisplayProgress] = useState(item.progress / 100);
  const animRef = useRef<number | null>(null);
  const currentRef = useRef(item.progress / 100);

  useEffect(() => {
    const target = item.progress / 100;
    if (target === currentRef.current) return;

    const from = currentRef.current;
    const diff = target - from;
    const duration = 1600;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = from + diff * eased;
      currentRef.current = value;
      setDisplayProgress(value);
      if (t < 1) {
        animRef.current = requestAnimationFrame(tick);
      }
    };

    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, [item.progress]);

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
      modifiers={[fillMaxWidth()]}
    >
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth(), padding(10, 12, 10, 12)]}
      >
        <Image
          source={{ uri: item.thumbnail }}
          style={{ borderRadius: 16 }}
          className="h-[64px] w-[114px]"
          resizeMode="cover"
        />

        <Column verticalArrangement={{ spacedBy: 6 }} modifiers={[weight(1)]}>
          <JCText
            maxLines={1}
            overflow="ellipsis"
            color={C.textPrimary}
            style={{ typography: "bodyMedium" }}
          >
            {item.title}
          </JCText>
          <JCText color={C.textSecondary} style={{ typography: "bodySmall" }}>
            {STAGE_LABELS[item.stage ?? "waiting"]}
            {item.stage !== "waiting" && item.stage !== "done" && item.progress > 0
              ? `  ${item.progress}%`
              : ""}
          </JCText>
          <LinearWavyProgressIndicator
            progress={displayProgress}
            color={C.progressFg}
            trackColor={C.progressBg}
            modifiers={[fillMaxWidth()]}
          />
        </Column>

        <FilledTonalIconButton
          onClick={onCancel}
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
