import DownloadCard from "@/components/DownloadCard";
import { C } from "@/constants/colors";
import { useStore } from "@/store";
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
import React, { useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Downloads() {
  const { top, bottom } = useSafeAreaInsets();
  const { completedDownloads, removeDownload } = useStore();
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);

  const handleConfirmDelete = () => {
    if (deleteJobId) removeDownload(deleteJobId);
    setDeleteJobId(null);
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
            {completedDownloads.map((item, index) => (
              <DownloadCard
                key={item.jobId}
                item={item}
                isFirst={index === 0}
                isLast={index === completedDownloads.length - 1}
                onDelete={() => setDeleteJobId(item.jobId)}
              />
            ))}
          </LazyColumn>
        )}
      </Host>

      {/* ── Delete Confirmation Dialog ── */}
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
