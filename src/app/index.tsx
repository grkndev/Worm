import DownloadItemCard from "@/components/DownloadItemCard";
import FormatPicker from "@/components/FormatPicker";
import { api, InspectResult } from "@/services/api";
import { useStore } from "@/store";
import { useSettings } from "@/store/settings-context";
import { useColors } from "@/store/theme-context";
import {
  AlertDialog,
  Column,
  Host,
  Icon,
  Text as JCText,
  LazyColumn,
  Shape,
  Spacer,
  Surface,
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  paddingAll,
  size,
} from "@expo/ui/jetpack-compose/modifiers";
import * as Clipboard from "expo-clipboard";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Image, Platform, Pressable,
  Text,
  TextInput,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ShareIntent } from "worm-share-intent";

function isUrl(text: string): boolean {
  try {
    const u = new URL(text);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Home() {
  const C = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const { activeJobs, startDownload, cancelJob, retryDownload } = useStore();
  const { settings } = useSettings();

  const [url, setUrl] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [inspectResult, setInspectResult] = useState<InspectResult | null>(
    null,
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inspectingRef = useRef(false);
  const lastClipRef = useRef("");

  const fetchUrl = async (target: string) => {
    if (!target || inspectingRef.current) return;
    inspectingRef.current = true;
    setInspecting(true);
    setUrl(target);
    setInputKey((k) => k + 1);
    try {
      const result = await api.inspect(target);
      setInspectResult(result);
      setPickerVisible(true);
    } catch (e: any) {
      setErrorMsg(e.message ?? "Could not fetch video info");
    } finally {
      inspectingRef.current = false;
      setInspecting(false);
    }
  };

  // Ref keeps closure always fresh — avoids stale capture in AppState listener
  const fetchUrlRef = useRef(fetchUrl);
  fetchUrlRef.current = fetchUrl;

  const handleSubmit = () => fetchUrl(url.trim());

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

  // ── Android Share Intent ────────────────────────────────────────────────
  useEffect(() => {
    if (Platform.OS !== "android") return;

    // Cold start: app was opened via a share intent
    const initialUrl = ShareIntent.getInitialSharedUrl();
    if (initialUrl) {
      fetchUrlRef.current(initialUrl);
      return;
    }

    // Warm start: app was already running when share was triggered
    const sub = ShareIntent.addShareListener(({ url }) => {
      fetchUrlRef.current(url);
    });
    return () => sub.remove();
  }, []);

  // ── Clipboard auto-detect ───────────────────────────────────────────────
  useEffect(() => {
    if (!settings.autoClipboard) return;

    const checkClipboard = async () => {
      const text = (await Clipboard.getStringAsync()).trim();
      if (!text || text === lastClipRef.current || !isUrl(text)) return;
      lastClipRef.current = text;
      fetchUrlRef.current(text);
    };

    checkClipboard();

    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      setTimeout(checkClipboard, 300);
    });

    return () => sub.remove();
  }, [settings.autoClipboard]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      {/* ── Logo ── */}
      <Image
        source={
          C.isDark
            ? require("@/assets/worm_light.png")
            : require("@/assets/worm.png")
        }
        resizeMode="contain"
        style={{ height: 24, width: "100%", marginTop: 16 }}
      />

      {/* ── URL Input ── */}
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
              <ActivityIndicator size="small" color={C.iconFg} />
            ) : (
              <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
                <Icon
                  source={require("@/assets/send.xml")}
                  size={20}
                  tint={C.iconFg}
                />
              </Host>
            )}
          </View>
        </Pressable>
      </View>

      {/* ── Subtitle ── */}
      <Text
        style={{
          fontFamily: "Poppins_400Regular",
          fontSize: 14,
          color: C.textSecondary,
          textAlign: "center",
          marginTop: 12,
          marginHorizontal: 32,
        }}
      >
        Download any content as any type{"\n"}from any sources
      </Text>

      {/* ── Section Header ── */}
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

      {/* ── Download List ── */}
      <Host colorScheme={C.isDark ? "dark" : "light"} style={{ flex: 1 }}>
        {activeJobs.length === 0 ? (
          <Column
            verticalArrangement="top"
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
                  tint={C.iconFg}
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
                onRetry={() => retryDownload(item.jobId)}
              />
            ))}
          </LazyColumn>
        )}
      </Host>

      {/* ── Format Picker Modal ── */}
      <FormatPicker
        visible={pickerVisible}
        result={inspectResult}
        onSelect={handleFormatSelect}
        onClose={() => {
          setPickerVisible(false);
          setInspectResult(null);
        }}
      />

      {/* ── Error Dialog ── */}
      {errorMsg && (
        <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
          <AlertDialog onDismissRequest={() => setErrorMsg(null)}>
            <AlertDialog.Title>
              <JCText>Error</JCText>
            </AlertDialog.Title>
            <AlertDialog.Text>
              <JCText>{errorMsg}</JCText>
            </AlertDialog.Text>
            <AlertDialog.ConfirmButton>
              <TextButton onClick={() => setErrorMsg(null)}>
                <JCText>OK</JCText>
              </TextButton>
            </AlertDialog.ConfirmButton>
          </AlertDialog>
        </Host>
      )}
    </View>
  );
}
