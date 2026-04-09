import FormatPicker from "@/components/FormatPicker";
import { api, DownloadStage, InspectResult } from "@/services/api";
import { ActiveJob, useStore } from "@/store";
import {
  AlertDialog,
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
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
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

export default function Home() {
  const { top, bottom } = useSafeAreaInsets();
  const { activeJobs, startDownload, cancelJob } = useStore();

  const [url, setUrl] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [inspectResult, setInspectResult] = useState<InspectResult | null>(
    null,
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmed = url.trim();
    if (!trimmed || inspecting) return;

    setInspecting(true);
    try {
      const result = await api.inspect(trimmed);
      setInspectResult(result);
      setPickerVisible(true);
    } catch (e: any) {
      setErrorMsg(e.message ?? "Could not fetch video info");
    } finally {
      setInspecting(false);
    }
  };

  const handleFormatSelect = async (formatId: string, outputExt?: string) => {
    setPickerVisible(false);
    const currentUrl = url.trim();
    const title = inspectResult?.title ?? "Untitled";
    const thumbnail = inspectResult?.thumbnail;

    setUrl("");
    setInputKey((k) => k + 1);
    setInspectResult(null);

    try {
      await startDownload(currentUrl, formatId, title, thumbnail, outputExt);
    } catch (e: any) {
      setErrorMsg(e.message ?? "Could not start download");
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
          onSubmitEditing={handleSubmit}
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
          disabled={inspecting}
          style={({ pressed }) => ({
            opacity: pressed || inspecting ? 0.7 : 1,
          })}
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
            {inspecting ? (
              <ActivityIndicator size="small" color={C.sendIcon} />
            ) : (
              <Host matchContents colorScheme="light">
                <Icon
                  source={require("@/assets/send.xml")}
                  size={20}
                  tint={C.sendIcon}
                />
              </Host>
            )}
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
        {activeJobs.length === 0 ? (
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
            {activeJobs.map((item, index) => (
              <DownloadItemCard
                key={item.jobId}
                item={item}
                isFirst={index === 0}
                isLast={index === activeJobs.length - 1}
                onCancel={() => cancelJob(item.jobId)}
              />
            ))}
          </LazyColumn>
        )}
      </Host>

      {/* ── Format Picker Modal ──────────────────────── */}
      <FormatPicker
        visible={pickerVisible}
        result={inspectResult}
        onSelect={handleFormatSelect}
        onClose={() => {
          setPickerVisible(false);
          setInspectResult(null);
        }}
      />

      {/* ── Error Dialog ─────────────────────────────── */}
      {errorMsg && (
        <Host matchContents colorScheme="light">
          <AlertDialog onDismissRequest={() => setErrorMsg(null)}>
            <AlertDialog.Title><JCText>Hata</JCText></AlertDialog.Title>
            <AlertDialog.Text><JCText>{errorMsg}</JCText></AlertDialog.Text>
            <AlertDialog.ConfirmButton>
              <TextButton onClick={() => setErrorMsg(null)}>
                <JCText>Tamam</JCText>
              </TextButton>
            </AlertDialog.ConfirmButton>
          </AlertDialog>
        </Host>
      )}
    </View>
  );
}

// ── Stage labels ─────────────────────────────────────────────────────────────

const STAGE_LABELS: Record<DownloadStage, string> = {
  waiting: "Bekleniyor...",
  video: "Video indiriliyor",
  audio: "Ses indiriliyor",
  merging: "Birleştiriliyor",
  saving: "Cihaza indiriliyor",
  done: "Tamamlandı",
};

// ── Smooth progress card ──────────────────────────────────────────────────────

function DownloadItemCard({
  item,
  isFirst,
  isLast,
  onCancel,
}: {
  item: ActiveJob;
  isFirst: boolean;
  isLast: boolean;
  onCancel: () => void;
}) {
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
    const duration = 1600; // slightly less than poll interval
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      // ease-out cubic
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
        {/* Thumbnail placeholder */}
        <Image
          source={{ uri: item.thumbnail }}
          style={{
            borderRadius: 16,
          }}
          className="h-[64px] w-[114px]"
          resizeMode="cover"
        />

        {/* Title + Progress */}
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
            {item.stage !== "waiting" &&
            item.stage !== "done" &&
            item.progress > 0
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

        {/* Cancel */}
        <FilledTonalIconButton
          onClick={onCancel}
          colors={{ containerColor: C.cancelBg, contentColor: C.cancelFg }}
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
}
