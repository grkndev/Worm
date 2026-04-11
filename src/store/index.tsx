import { api, FileInfo, Job, DownloadStage, deriveStage } from "@/services/api";
import { API_BASE_URL } from "@/constants/config";
import { PersistedDownload, loadPersistedDownloads, savePersistedDownloads } from "@/store/persistence";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Alert, AppState, AppStateStatus, PermissionsAndroid, Platform } from "react-native";
import { DownloadService } from "worm-download-service";

export type ActiveJob = {
  jobId: string;
  url: string;
  title: string;
  thumbnail?: string;
  progress: number;
  status: Job["status"];
  stage: DownloadStage;
  downloadToken: string | null;
};

export type CompletedDownload = PersistedDownload;

type StoreContextType = {
  activeJobs: ActiveJob[];
  completedDownloads: CompletedDownload[];
  startDownload: (
    url: string,
    formatId: string,
    title: string,
    thumbnail?: string,
    outputExt?: string,
  ) => Promise<void>;
  cancelJob: (jobId: string) => Promise<void>;
  removeDownload: (jobId: string) => void;
};

const StoreContext = createContext<StoreContextType | null>(null);

function mimeToType(mimeType: string): "video" | "audio" | "image" | "document" {
  const base = mimeType.split("/")[0];
  if (base === "video") return "video";
  if (base === "audio") return "audio";
  if (base === "image") return "image";
  return "document";
}

async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return true;
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [activeJobs, setActiveJobs] = useState<ActiveJob[]>([]);
  const [completedDownloads, setCompletedDownloads] = useState<CompletedDownload[]>([]);

  // Foreground polling timers (used when app is in foreground)
  const pollTimers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  // Track which jobs are being handled by the background service
  const backgroundJobs = useRef<Set<string>>(new Set());

  useEffect(() => {
    loadPersistedDownloads().then(setCompletedDownloads);
  }, []);

  // Subscribe to background service events
  useEffect(() => {
    const progressSub = DownloadService.addProgressListener(({ jobId, progress, stage }) => {
      setActiveJobs((prev) =>
        prev.map((j) =>
          j.jobId === jobId
            ? { ...j, progress, stage: stage as DownloadStage, status: "active" }
            : j
        )
      );
    });

    const completedSub = DownloadService.addCompletedListener(({ jobId, title, savedToGallery }) => {
      setActiveJobs((prev) => {
        const job = prev.find((j) => j.jobId === jobId);
        const entry: PersistedDownload = {
          jobId,
          title,
          fileName: `${title}.mp4`,
          mimeType: "video/mp4",
          fileSizeBytes: 0,
          type: "video",
          savedAt: new Date().toISOString(),
          savedToGallery,
          thumbnail: job?.thumbnail,
        };
        setCompletedDownloads((prevC) => {
          const next = [entry, ...prevC];
          savePersistedDownloads(next);
          return next;
        });
        backgroundJobs.current.delete(jobId);
        return prev.filter((j) => j.jobId !== jobId);
      });
    });

    const failedSub = DownloadService.addFailedListener(({ jobId, error }) => {
      backgroundJobs.current.delete(jobId);
      setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
      Alert.alert("İndirme başarısız", error);
    });

    return () => {
      progressSub.remove();
      completedSub.remove();
      failedSub.remove();
    };
  }, []);

  // When app goes to background, hand off foreground-polled jobs to native service
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "background" || nextState === "inactive") {
        // Hand off any jobs still in foreground polling to the background service
        setActiveJobs((prev) => {
          for (const job of prev) {
            if (!backgroundJobs.current.has(job.jobId)) {
              stopPolling(job.jobId);
              backgroundJobs.current.add(job.jobId);
              DownloadService.startBackgroundJob(
                job.jobId,
                job.title,
                job.thumbnail ?? null,
                API_BASE_URL
              );
            }
          }
          return prev;
        });
      }
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, []);

  const stopPolling = (jobId: string) => {
    if (pollTimers.current[jobId]) {
      clearInterval(pollTimers.current[jobId]);
      delete pollTimers.current[jobId];
    }
  };

  const handleCompletion = useCallback(
    async (jobId: string, downloadToken: string, title: string, thumbnail?: string) => {
      let fileInfo: FileInfo | null = null;
      try {
        fileInfo = await api.getFileInfo(downloadToken);
      } catch (e) {
        console.error("[store] getFileInfo failed:", e);
      }

      const fileName = fileInfo?.fileName ?? `${title}.mp4`;
      const mimeType = fileInfo?.mimeType ?? "video/mp4";
      const fileSizeBytes = fileInfo?.fileSizeBytes ?? 0;
      const fileType = mimeToType(mimeType);
      let savedToGallery = false;
      let localPath: string | undefined;

      if (fileInfo) {
        let cachedUri: string | null = null;
        try {
          const dest = (FileSystem.cacheDirectory ?? "") + fileInfo.fileName;
          const result = await FileSystem.downloadAsync(api.fileUrl(downloadToken), dest);
          cachedUri = result.uri;
        } catch (e) {
          console.error("[store] FileSystem.downloadAsync failed:", e);
        }

        if (cachedUri) {
          try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status === "granted") {
              await MediaLibrary.saveToLibraryAsync(cachedUri);
              savedToGallery = true;
            }
          } catch (e) {
            console.error("[store] saveToLibraryAsync failed:", e);
          }
          try { await FileSystem.deleteAsync(cachedUri, { idempotent: true }); } catch {}
        }
      }

      const entry: PersistedDownload = {
        jobId,
        title,
        fileName,
        mimeType,
        fileSizeBytes,
        type: fileType,
        savedAt: new Date().toISOString(),
        savedToGallery,
        localPath,
        thumbnail,
      };

      setCompletedDownloads((prev) => {
        const next = [entry, ...prev];
        savePersistedDownloads(next);
        return next;
      });
      setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
    },
    [],
  );

  const startPolling = useCallback((jobId: string, title: string, thumbnail?: string) => {
    stopPolling(jobId);
    pollTimers.current[jobId] = setInterval(async () => {
      try {
        const job = await api.getJob(jobId);
        const stage =
          job.stage && job.stage !== "waiting"
            ? job.stage
            : deriveStage(job.progress, job.status);

        setActiveJobs((prev) =>
          prev.map((j) =>
            j.jobId === jobId
              ? { ...j, progress: job.progress, status: job.status, stage, downloadToken: job.downloadToken }
              : j,
          ),
        );

        if (job.status === "completed" && job.downloadToken) {
          stopPolling(jobId);
          await handleCompletion(jobId, job.downloadToken, title, thumbnail);
        } else if (job.status === "failed" || job.status === "cancelled") {
          stopPolling(jobId);
          setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
          if (job.status === "failed") {
            Alert.alert("İndirme başarısız", job.error ?? "Bilinmeyen bir hata oluştu.");
          }
        }
      } catch {
        // ignore transient network errors
      }
    }, 2000);
  }, [handleCompletion]);

  const startDownload = useCallback(
    async (
      url: string,
      formatId: string,
      title: string,
      thumbnail?: string,
      outputExt?: string,
    ) => {
      // Request notification permission before first download
      await requestNotificationPermission();

      const { jobId } = await api.createJob(url, formatId, outputExt);

      setActiveJobs((prev) => [
        ...prev,
        {
          jobId,
          url,
          title,
          thumbnail,
          progress: 0,
          status: "waiting",
          stage: "waiting",
          downloadToken: null,
        },
      ]);

      if (AppState.currentState === "active") {
        // App is in foreground — use JS polling
        startPolling(jobId, title, thumbnail);
      } else {
        // App is already in background — hand off directly to native service
        backgroundJobs.current.add(jobId);
        DownloadService.startBackgroundJob(jobId, title, thumbnail ?? null, API_BASE_URL);
      }
    },
    [startPolling],
  );

  const cancelJob = useCallback(async (jobId: string) => {
    stopPolling(jobId);
    if (backgroundJobs.current.has(jobId)) {
      DownloadService.cancelBackgroundJob(jobId);
      backgroundJobs.current.delete(jobId);
    }
    await api.deleteJob(jobId).catch(() => {});
    setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
  }, []);

  const removeDownload = useCallback((jobId: string) => {
    setCompletedDownloads((prev) => {
      const next = prev.filter((d) => d.jobId !== jobId);
      savePersistedDownloads(next);
      return next;
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        activeJobs,
        completedDownloads,
        startDownload,
        cancelJob,
        removeDownload,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
