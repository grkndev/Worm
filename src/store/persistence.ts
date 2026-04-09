import * as FileSystem from "expo-file-system/legacy";

export type PersistedDownload = {
  jobId: string;
  title: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  type: "video" | "audio" | "image" | "document";
  savedAt: string;
  savedToGallery: boolean;
  localPath?: string;
  thumbnail?: string;
};

const FILE_PATH = FileSystem.documentDirectory + "worm_downloads_v1.json";

export async function loadPersistedDownloads(): Promise<PersistedDownload[]> {
  try {
    const info = await FileSystem.getInfoAsync(FILE_PATH);
    if (!info.exists) return [];
    const content = await FileSystem.readAsStringAsync(FILE_PATH);
    return JSON.parse(content) as PersistedDownload[];
  } catch {
    return [];
  }
}

export async function savePersistedDownloads(list: PersistedDownload[]): Promise<void> {
  try {
    await FileSystem.writeAsStringAsync(FILE_PATH, JSON.stringify(list));
  } catch {
    // silently fail
  }
}
