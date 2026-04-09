import { useStore } from "@/store";
import {
  AlertDialog,
  Column,
  FilledTonalIconButton,
  Host,
  Icon,
  Text as JCText,
  LazyColumn,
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
import React, { useState } from "react";
import { Image, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const C = {
  bg: "#FFFFFF",
  cardBg: "#F4EDFF",
  thumb: "#D0BCFF",
  deleteBtn: "#D0BCFF",
  textPrimary: "#1D1B20",
  textSecondary: "#49454F",
  divider: "#CAC4D0",
  iconFg: "#1D192B",
  accent: "#6750A4",
};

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

function formatBytes(bytes: number): string {
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays === 0)
    return `Bugün, ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  if (diffDays === 1) return "Dün";
  return d.toLocaleDateString("tr-TR", { month: "short", day: "numeric" });
}

export default function Downloads() {
  const { top, bottom } = useSafeAreaInsets();
  const { completedDownloads, removeDownload } = useStore();
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);

  const handleDelete = (jobId: string) => setDeleteJobId(jobId);
  const handleConfirmDelete = () => {
    if (deleteJobId) removeDownload(deleteJobId);
    setDeleteJobId(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      {/* ── Page Title ───────────────────────────────── */}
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

      {/* ── Section Header ───────────────────────────── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 20,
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
          {completedDownloads.length} Dosya
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: C.divider }} />
      </View>

      {/* ── Downloads List ───────────────────────────── */}
      <Host colorScheme="light" style={{ flex: 1 }}>
        {completedDownloads.length === 0 ? (
          <Column
            verticalArrangement="center"
            horizontalAlignment="center"
            modifiers={[fillMaxSize(), paddingAll(32)]}
          >
            <Surface
              color="#E8DEF8"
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
              Henüz indirme yok
            </JCText>

            <Spacer modifiers={[size(0, 6)]} />

            <JCText
              color={C.textSecondary}
              style={{ typography: "bodySmall", textAlign: "center" }}
            >
              Tamamlanan indirmeler burada görünecek
            </JCText>
          </Column>
        ) : (
          <LazyColumn
            verticalArrangement={{ spacedBy: 3 }}
            contentPadding={{ start: 16, end: 16, top: 0, bottom: bottom + 96 }}
            modifiers={[fillMaxSize()]}
          >
            {completedDownloads.map((item, index) => {
              const isFirst = index === 0;
              const isLast = index === completedDownloads.length - 1;
              const topRadius = isFirst ? 28 : 12;
              const bottomRadius = isLast ? 28 : 12;
              const fileType = item.type;

              return (
                <Surface
                  key={item.jobId}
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
                    {/* Thumbnail or type badge */}
                    {item.thumbnail ? (
                      <Image
                        source={{ uri: item.thumbnail }}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 16,
                        }}
                        resizeMode="cover"
                      />
                    ) : (
                      <Surface
                        color={TYPE_COLOR[fileType]}
                        shape={Shape.RoundedCorner({
                          cornerRadii: {
                            topStart: 16,
                            topEnd: 16,
                            bottomStart: 16,
                            bottomEnd: 16,
                          },
                        })}
                        modifiers={[size(64, 64)]}
                      >
                        <Column
                          verticalArrangement="center"
                          horizontalAlignment="center"
                          modifiers={[fillMaxSize()]}
                        >
                          <JCText
                            color="#FFFFFF"
                            style={{ typography: "labelSmall" }}
                          >
                            {TYPE_LABEL[fileType]}
                          </JCText>
                        </Column>
                      </Surface>
                    )}

                    {/* File info */}
                    <Column
                      verticalArrangement={{ spacedBy: 3 }}
                      modifiers={[weight(1)]}
                    >
                      <JCText
                        maxLines={1}
                        overflow="ellipsis"
                        color={C.textPrimary}
                        style={{ typography: "bodyMedium" }}
                      >
                        {item.title}
                      </JCText>
                      {/* <JCText
                        maxLines={1}
                        overflow="ellipsis"
                        color={C.textSecondary}
                        style={{ typography: "bodySmall" }}
                      >
                        {item.fileName}
                      </JCText> */}
                      <JCText
                        color={C.textSecondary}
                        style={{ typography: "bodySmall" }}
                      >
                        {`${formatBytes(item.fileSizeBytes)}  ·  ${formatDate(item.savedAt)}`}
                        {item.savedToGallery
                          ? item.type === "video" || item.type === "image"
                            ? "  · Galeriye eklendi"
                            : "  · İndirilenler'e kaydedildi"
                          : item.localPath
                            ? "  · Cihaza kaydedildi"
                            : ""}
                      </JCText>
                    </Column>

                    {/* Delete */}
                    <FilledTonalIconButton
                      onClick={() => handleDelete(item.jobId)}
                      colors={{
                        containerColor: C.deleteBtn,
                        contentColor: C.iconFg,
                      }}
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
            })}
          </LazyColumn>
        )}
      </Host>

      {/* ── Delete Confirmation Dialog ───────────────── */}
      {deleteJobId && (
        <Host matchContents colorScheme="light">
          <AlertDialog onDismissRequest={() => setDeleteJobId(null)}>
            <AlertDialog.Title><JCText>Kaldır</JCText></AlertDialog.Title>
            <AlertDialog.Text><JCText>Bu indirme geçmişten silinsin mi?</JCText></AlertDialog.Text>
            <AlertDialog.DismissButton>
              <TextButton onClick={() => setDeleteJobId(null)}>
                <JCText>İptal</JCText>
              </TextButton>
            </AlertDialog.DismissButton>
            <AlertDialog.ConfirmButton>
              <TextButton onClick={handleConfirmDelete}>
                <JCText>Sil</JCText>
              </TextButton>
            </AlertDialog.ConfirmButton>
          </AlertDialog>
        </Host>
      )}
    </View>
  );
}
