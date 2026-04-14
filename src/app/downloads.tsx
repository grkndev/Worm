import DownloadCard from "@/components/DownloadCard";
import { useColors } from "@/store/theme-context";
import { useStore } from "@/store";
import { PersistedDownload } from "@/store/persistence";
import {
  AlertDialog,
  Host,
  Icon,
  Text as JCText,
  Column,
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
import { ArrowDownUp } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FilterType = "all" | PersistedDownload["type"];
type SortType = "date-desc" | "date-asc" | "size-desc" | "size-asc";

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "video", label: "Video" },
  { key: "audio", label: "Audio" },
];

const SORT_OPTIONS: { key: SortType; label: string }[] = [
  { key: "date-desc", label: "Newest first" },
  { key: "date-asc", label: "Oldest first" },
  { key: "size-desc", label: "Largest first" },
  { key: "size-asc", label: "Smallest first" },
];

export default function Downloads() {
  const C = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const { completedDownloads, removeDownload } = useStore();
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("date-desc");
  const [search, setSearch] = useState("");
  const [showSortPicker, setShowSortPicker] = useState(false);

  const filtered = useMemo(() => {
    let list = completedDownloads;

    if (filter !== "all") {
      list = list.filter((d) => d.type === filter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((d) => d.title.toLowerCase().includes(q));
    }

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
        case "date-asc":
          return new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime();
        case "size-desc":
          return (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0);
        case "size-asc":
          return (a.fileSizeBytes ?? 0) - (b.fileSizeBytes ?? 0);
      }
    });

    return list;
  }, [completedDownloads, filter, search, sortBy]);

  const handleConfirmDelete = () => {
    if (deleteJobId) removeDownload(deleteJobId);
    setDeleteJobId(null);
  };

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.key === sortBy)?.label ?? "Sort";

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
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
        Downloads
      </Text>

      {/* ── Search bar ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginHorizontal: 16,
          marginTop: 12,
          marginBottom: 4,
          backgroundColor: C.inputBg,
          borderRadius: 9999,
          paddingHorizontal: 14,
          height: 44,
          gap: 8,
        }}
      >
        <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
          <Icon
            source={require("@/assets/download.xml")}
            size={16}
            tint={C.textSecondary}
          />
        </Host>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search downloads..."
          placeholderTextColor={C.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          style={{
            flex: 1,
            fontFamily: "Poppins_400Regular",
            fontSize: 13,
            color: C.textPrimary,
          }}
        />
        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch("")}
            hitSlop={12}
            accessibilityLabel="Clear search"
            accessibilityRole="button"
          >
            <Text style={{ color: C.textSecondary, fontSize: 16 }}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ── Section Header ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 12,
          marginHorizontal: 16,
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontFamily: "Poppins_600SemiBold",
            fontSize: 14,
            color: C.textPrimary,
          }}
        >
          {filtered.length} Files
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />

        {/* Sort button */}
        {completedDownloads.length > 0 && (
          <Pressable
            onPress={() => setShowSortPicker(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 1,
              borderColor: C.outline,
            }}
          >
            <ArrowDownUp size={12} color={C.primary} strokeWidth={2.5} />
            <Text
              style={{
                fontFamily: "Poppins_600SemiBold",
                fontSize: 11,
                color: C.primary,
                letterSpacing: 0.1,
              }}
            >
              {currentSortLabel}
            </Text>
          </Pressable>
        )}
      </View>

      {/* ── Filter Row ── */}
      {completedDownloads.length > 0 && (
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 16,
            marginBottom: 8,
            gap: 6,
          }}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 6,
                  borderRadius: 9999,
                  backgroundColor: active ? C.secondaryContainer : "transparent",
                  borderWidth: active ? 0 : 1,
                  borderColor: C.outline,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins_600SemiBold",
                    fontSize: 11,
                    color: active ? C.onSecondaryContainer : C.onSurfaceVariant,
                    letterSpacing: 0.1,
                  }}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* ── Downloads List ── */}
      {completedDownloads.length === 0 ? (
        <Host colorScheme={C.isDark ? "dark" : "light"} style={{ flex: 1 }}>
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
              No downloads yet
            </JCText>
            <Spacer modifiers={[size(0, 6)]} />
            <JCText
              color={C.textSecondary}
              style={{ typography: "bodySmall", textAlign: "center" }}
            >
              Completed downloads will appear here
            </JCText>
          </Column>
        </Host>
      ) : filtered.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 32,
          }}
        >
          <Text
            style={{
              fontFamily: "Poppins_400Regular",
              fontSize: 14,
              color: C.textSecondary,
              textAlign: "center",
            }}
          >
            No results found
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.jobId}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: bottom + 96,
            gap: 3,
          }}
          renderItem={({ item, index }) => (
            <DownloadCard
              item={item}
              isFirst={index === 0}
              isLast={index === filtered.length - 1}
              onDelete={() => setDeleteJobId(item.jobId)}
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Delete Confirmation Dialog ── */}
      {deleteJobId && (
        <Host matchContents colorScheme={C.isDark ? "dark" : "light"}>
          <AlertDialog onDismissRequest={() => setDeleteJobId(null)}>
            <AlertDialog.Title>
              <JCText>Remove</JCText>
            </AlertDialog.Title>
            <AlertDialog.Text>
              <JCText>Remove this download from history?</JCText>
            </AlertDialog.Text>
            <AlertDialog.DismissButton>
              <TextButton onClick={() => setDeleteJobId(null)}>
                <JCText>Cancel</JCText>
              </TextButton>
            </AlertDialog.DismissButton>
            <AlertDialog.ConfirmButton>
              <TextButton onClick={handleConfirmDelete}>
                <JCText>Delete</JCText>
              </TextButton>
            </AlertDialog.ConfirmButton>
          </AlertDialog>
        </Host>
      )}

      {/* ── Sort Picker Bottom Sheet ── */}
      <Modal
        visible={showSortPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSortPicker(false)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: C.scrim, justifyContent: "flex-end" }}
          onPress={() => setShowSortPicker(false)}
        >
          <Pressable onPress={() => {}} style={{ backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: bottom + 12 }}>
            {/* Handle */}
            <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: C.divider, alignSelf: "center", marginTop: 12, marginBottom: 4 }} />

            <Text style={{ fontFamily: "Poppins_600SemiBold", fontSize: 16, color: C.textPrimary, paddingHorizontal: 20, paddingVertical: 12 }}>
              Sort by
            </Text>

            {SORT_OPTIONS.map((s, i) => {
              const active = s.key === sortBy;
              return (
                <Pressable
                  key={s.key}
                  onPress={() => { setSortBy(s.key); setShowSortPicker(false); }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 14,
                    paddingHorizontal: 20,
                    backgroundColor: active ? C.cardBg : "transparent",
                    borderTopWidth: i === 0 ? 1 : 0,
                    borderBottomWidth: 1,
                    borderColor: C.divider,
                    gap: 14,
                  }}
                >
                  {/* Radio dot */}
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: active ? C.accent : C.divider, alignItems: "center", justifyContent: "center" }}>
                    {active && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent }} />}
                  </View>
                  <Text style={{ fontFamily: active ? "Poppins_600SemiBold" : "Poppins_400Regular", fontSize: 14, color: active ? C.accent : C.textPrimary, flex: 1 }}>
                    {s.label}
                  </Text>
                  {active && (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent }} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
