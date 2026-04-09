import { api, FileInfo, Job, DownloadStage, deriveStage } from "@/services/api";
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
import { Alert } from "react-native";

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

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [activeJobs, setActiveJobs] = useState<ActiveJob[]>([]);
  const [completedDownloads, setCompletedDownloads] = useState<CompletedDownload[]>([]);
  const pollTimers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  useEffect(() => {
    loadPersistedDownloads().then(setCompletedDownloads);
  }, []);

  const stopPolling = (jobId: string) => {
    if (pollTimers.current[jobId]) {
      clearInterval(pollTimers.current[jobId]);
      delete pollTimers.current[jobId];
    }
  };

  const handleCompletion = useCallback(
    async (jobId: string, downloadToken: string, title: string, thumbnail?: string) => {
      // Fetch file metadata — if this fails we still create a minimal entry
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
        // Step 1: Download file from backend to device cache
        let cachedUri: string | null = null;
        try {
          const dest = (FileSystem.cacheDirectory ?? "") + fileInfo.fileName;
          const result = await FileSystem.downloadAsync(
            api.fileUrl(downloadToken),
            dest,
          );
          cachedUri = result.uri;
          console.log("[store] Downloaded to cache:", cachedUri);
        } catch (e) {
          console.error("[store] FileSystem.downloadAsync failed:", e);
        }

        // Step 2: Save to public storage via MediaLibrary (accessible from Files/Downloads)
        if (cachedUri) {
          try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            console.log("[store] MediaLibrary permission:", status);
            if (status === "granted") {
              await MediaLibrary.saveToLibraryAsync(cachedUri);
              savedToGallery = true;
              console.log("[store] Saved to media library:", fileInfo.fileName);
            }
          } catch (e) {
            console.error("[store] saveToLibraryAsync failed:", e);
          }
          try { await FileSystem.deleteAsync(cachedUri, { idempotent: true }); } catch {}
          cachedUri = null;
        }
      }

      // Always create the entry — even if the device save failed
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
        // If backend returns "waiting" while job is active, derive from progress instead
        const stage =
          job.stage && job.stage !== "waiting"
            ? job.stage
            : deriveStage(job.progress, job.status);

        setActiveJobs((prev) =>
          prev.map((j) =>
            j.jobId === jobId
              ? {
                  ...j,
                  progress: job.progress,
                  status: job.status,
                  stage,
                  downloadToken: job.downloadToken,
                }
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
            Alert.alert(
              "İndirme başarısız",
              job.error ?? "Bilinmeyen bir hata oluştu.",
            );
          }
        }
      } catch {
        // ignore transient network errors, keep polling
      }
    }, 2000);
  }, []);

  const startDownload = useCallback(
    async (
      url: string,
      formatId: string,
      title: string,
      thumbnail?: string,
      outputExt?: string,
    ) => {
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
      startPolling(jobId, title, thumbnail);
    },
    [startPolling],
  );

  const cancelJob = useCallback(async (jobId: string) => {
    stopPolling(jobId);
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
