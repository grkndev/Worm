import DownloadCard from "@/components/DownloadCard";
import { C } from "@/constants/colors";
import { useStore } from "@/store";
import { PersistedDownload } from "@/store/persistence";
import {
  AlertDialog,
  Column,
  Host,
  Icon,
  Text as JCText,
  LazyColumn,
  SegmentedButton,
  Shape,
  SingleChoiceSegmentedButtonRow,
  Spacer,
  Surface,
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
  size,
} from "@expo/ui/jetpack-compose/modifiers";
import React, { useState } from "react";
import { Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FilterType = "all" | PersistedDownload["type"];

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "video", label: "Video" },
  { key: "audio", label: "Audio" },
  { key: "image", label: "Image" },
  { key: "document", label: "Doc" },
];

export default function Downloads() {
  const { top, bottom } = useSafeAreaInsets();
  const { completedDownloads, removeDownload } = useStore();
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered =
    filter === "all"
      ? completedDownloads
      : completedDownloads.filter((d) => d.type === filter);

  const handleConfirmDelete = () => {
    if (deleteJobId) removeDownload(deleteJobId);
    setDeleteJobId(null);
  };

  const handleShare = (item: PersistedDownload) => {
    Share.share({ message: item.title, title: item.fileName });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      {/* ── Page Title ── */}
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

      {/* ── Section Header ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 20,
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
          {completedDownloads.length} Files
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />
      </View>

      {/* ── Filter Row ── */}
      {completedDownloads.length > 0 && (
        <Host
          colorScheme="light"
          style={{ marginHorizontal: 16, marginBottom: 8 }}
        >
          <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
            {FILTERS.map((f) => (
              <SegmentedButton
                key={f.key}
                selected={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                <SegmentedButton.Label>
                  <JCText>{f.label}</JCText>
                </SegmentedButton.Label>
              </SegmentedButton>
            ))}
          </SingleChoiceSegmentedButtonRow>
        </Host>
      )}

      {/* ── Downloads List ── */}
      <Host colorScheme="light" style={{ flex: 1 }}>
        {completedDownloads.length === 0 ? (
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
        ) : filtered.length === 0 ? (
          <Column
            verticalArrangement="center"
            horizontalAlignment="center"
            modifiers={[fillMaxSize(), paddingAll(32)]}
          >
            <JCText
              color={C.textSecondary}
              style={{ typography: "bodyMedium", textAlign: "center" }}
            >
              No {filter} files
            </JCText>
          </Column>
        ) : (
          <LazyColumn
            verticalArrangement={{ spacedBy: 3 }}
            contentPadding={{ start: 16, end: 16, top: 0, bottom: bottom + 96 }}
            modifiers={[fillMaxSize()]}
          >
            {filtered.map((item, index) => (
              <DownloadCard
                key={item.jobId}
                item={item}
                isFirst={index === 0}
                isLast={index === filtered.length - 1}
                onDelete={() => setDeleteJobId(item.jobId)}
                onShare={() => handleShare(item)}
              />
            ))}
          </LazyColumn>
        )}
      </Host>

      {/* ── Delete Confirmation Dialog ── */}
      {deleteJobId && (
        <Host matchContents colorScheme="light">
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
    </View>
  );
}
