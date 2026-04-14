import { THEME_META, ThemeKey, THEMES } from "@/constants/themes";
import { useStore } from "@/store";
import { useSettings } from "@/store/settings-context";
import { useColors } from "@/store/theme-context";
import { formatBytes } from "@/utils/format";
import { Host, Switch as JCSwitch } from "@expo/ui/jetpack-compose";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SettingRowProps = {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
};

function SettingRow({ label, description, value, onChange }: SettingRowProps) {
  const C = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 16,
        paddingHorizontal: 20,
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: 14,
            color: C.textPrimary,
            marginBottom: 2,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontFamily: "Poppins_400Regular",
            fontSize: 12,
            color: C.textSecondary,
            lineHeight: 18,
          }}
        >
          {description}
        </Text>
      </View>
      <View style={{ transform: [{ scale: 0.75 }] }}>
        <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
          <JCSwitch
            value={value}
            onCheckedChange={onChange}
            colors={{
              checkedTrackColor: C.accent,
              checkedThumbColor: C.onPrimary,
              uncheckedTrackColor: C.divider,
              uncheckedThumbColor: C.onPrimary,
            }}
          />
        </Host>
      </View>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  const C = useColors();
  return (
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
          fontSize: 13,
          color: C.accent,
          letterSpacing: 0.5,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
      <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />
    </View>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  const C = useColors();
  return (
    <View
      style={{
        marginHorizontal: 16,
        backgroundColor: C.cardBg,
        borderRadius: 20,
        overflow: "hidden",
      }}
    >
      {children}
    </View>
  );
}

function Divider() {
  const C = useColors();
  return (
    <View
      style={{
        height: 1,
        backgroundColor: C.divider,
        marginHorizontal: 20,
        opacity: 0.5,
      }}
    />
  );
}

type StatItemProps = {
  label: string;
  value: string;
};

function StatItem({ label, value }: StatItemProps) {
  const C = useColors();
  return (
    <View style={{ flex: 1, alignItems: "center", paddingVertical: 10 }}>
      <Text
        style={{
          fontFamily: "Poppins_800ExtraBold",
          fontSize: 17,
          color: C.accent,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: "Poppins_400Regular",
          fontSize: 10,
          color: C.textSecondary,
          marginTop: 1,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function SettingsScreen() {
  const C = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const { settings, updateSetting } = useSettings();
  const { completedDownloads } = useStore();

  const totalSize = completedDownloads.reduce(
    (acc, d) => acc + (d.fileSizeBytes ?? 0),
    0,
  );
  const videoCount = completedDownloads.filter(
    (d) => d.type === "video",
  ).length;
  const audioCount = completedDownloads.filter(
    (d) => d.type === "audio",
  ).length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: top, paddingBottom: bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Title ── */}
      <Text
        style={{
          fontFamily: "Poppins_600SemiBold",
          fontSize: 28,
          color: C.textPrimary,
          marginTop: 20,
          marginHorizontal: 20,
        }}
      >
        Settings
      </Text>

      {/* ── Appearance ── */}
      <SectionHeader title="Appearance" />
      <View
        style={{
          marginHorizontal: 16,
          backgroundColor: C.cardBg,
          borderRadius: 20,
          padding: 16,
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        {(Object.keys(THEMES) as ThemeKey[]).map((key) => {
          const meta = THEME_META[key];
          const active = (settings.theme ?? "light") === key;
          return (
            <Pressable
              key={key}
              onPress={() => updateSetting("theme", key)}
              accessibilityLabel={`${meta.name} theme`}
              accessibilityRole="button"
              style={{ alignItems: "center", gap: 6, minWidth: 56 }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: meta.container,
                  borderWidth: active ? 2.5 : 1.5,
                  borderColor: active ? meta.primary : C.outlineVariant,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: meta.primary,
                    opacity: active ? 1 : 0.5,
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: active ? "Poppins_600SemiBold" : "Poppins_400Regular",
                  fontSize: 9,
                  color: active ? C.accent : C.textSecondary,
                  letterSpacing: 0.2,
                }}
              >
                {meta.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ── Preferences ── */}
      <SectionHeader title="Preferences" />
      <Card>
        <SettingRow
          label="Auto Clipboard"
          description="Automatically detect URLs copied to clipboard"
          value={settings.autoClipboard}
          onChange={(v) => updateSetting("autoClipboard", v)}
        />
        <Divider />
        <SettingRow
          label="Save to Gallery"
          description="Automatically add completed downloads to your gallery"
          value={settings.autoSaveGallery}
          onChange={(v) => updateSetting("autoSaveGallery", v)}
        />
        <Divider />
        <SettingRow
          label="Notifications"
          description="Show notifications when downloads complete"
          value={settings.notifications}
          onChange={(v) => updateSetting("notifications", v)}
        />
      </Card>

      {/* ── Statistics ── */}
      <SectionHeader title="Statistics" />
      <View
        style={{
          marginHorizontal: 16,
          backgroundColor: C.cardBg,
          borderRadius: 20,
          padding: 4,
        }}
      >
        {/* Total row */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 4,
            alignItems: "center",
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Poppins_800ExtraBold",
                fontSize: 24,
                color: C.accent,
                lineHeight: 30,
              }}
            >
              {completedDownloads.length}
            </Text>
            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                fontSize: 11,
                color: C.textSecondary,
              }}
            >
              Total Downloads
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text
              style={{
                fontFamily: "Poppins_600SemiBold",
                fontSize: 13,
                color: C.textPrimary,
              }}
            >
              {formatBytes(totalSize)}
            </Text>
            <Text
              style={{
                fontFamily: "Poppins_400Regular",
                fontSize: 12,
                color: C.textSecondary,
              }}
            >
              Total Size
            </Text>
          </View>
        </View>

        {/* Type breakdown */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: C.inputBg,
            borderRadius: 16,
            margin: 8,
          }}
        >
          <StatItem label="Video" value={String(videoCount)} />
          <View
            style={{ width: 1, backgroundColor: C.divider, marginVertical: 12 }}
          />
          <StatItem label="Audio" value={String(audioCount)} />
        </View>
      </View>
    </ScrollView>
  );
}
