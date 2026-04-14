import * as FileSystem from "expo-file-system/legacy";
import { ThemeKey } from "@/constants/themes";

export type Settings = {
  autoClipboard: boolean;
  autoSaveGallery: boolean;
  notifications: boolean;
  theme: ThemeKey;
};

const FILE_PATH = FileSystem.documentDirectory + "worm_settings_v1.json";

const DEFAULTS: Settings = {
  autoClipboard: true,
  autoSaveGallery: true,
  notifications: true,
  theme: "light",
};

export async function loadSettings(): Promise<Settings> {
  try {
    const info = await FileSystem.getInfoAsync(FILE_PATH);
    if (!info.exists) return { ...DEFAULTS };
    const content = await FileSystem.readAsStringAsync(FILE_PATH);
    return { ...DEFAULTS, ...JSON.parse(content) };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveSettings(s: Settings): Promise<void> {
  try {
    await FileSystem.writeAsStringAsync(FILE_PATH, JSON.stringify(s));
  } catch {}
}
