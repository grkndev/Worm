import { api, FileInfo, Job, DownloadStage, deriveStage } from "@/services/api";
import { API_BASE_URL } from "@/constants/config";
import {
  PersistedDownload,
  loadPersistedDownloads,
  savePersistedDownloads,
} from "@/store/persistence";
import { useSettings } from "@/store/settings-context";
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
import {
  AppState,
  AppStateStatus,
  PermissionsAndroid,
  Platform,
} from "react-native";
import { DownloadService } from "worm-download-service";

export type ActiveJob = {
  jobId: string;
  url: string;
  formatId: string;
  outputExt?: string;
  title: string;
  thumbnail?: string;
  progress: number;
  status: Job["status"];
  stage: DownloadStage;
  downloadToken: string | null;
};

export type QueuedJob = {
  url: string;
  formatId: string;
  outputExt?: string;
  title: string;
  thumbnail?: string;
};

export type CompletedDownload = PersistedDownload;

const MAX_CONCURRENT = 3;
const FILES_DIR = (FileSystem.documentDirectory ?? "") + "worm_files/";

type StoreContextType = {
  activeJobs: ActiveJob[];
  queuedJobs: QueuedJob[];
  completedDownloads: CompletedDownload[];
  startDownload: (
    url: string,
    formatId: string,
    title: string,
    thumbnail?: string,
    outputExt?: string,
  ) => Promise<void>;
  cancelJob: (jobId: string) => Promise<void>;
  retryDownload: (jobId: string) => void;
  removeDownload: (jobId: string) => void;
};

const StoreContext = createContext<StoreContextType | null>(null);

function mimeToType(mimeType: string): "video" | "audio" {
  const base = mimeType.split("/")[0];
  if (base === "audio") return "audio";
  return "video";
}

async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return true;
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

async function ensureFilesDir(): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(FILES_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(FILES_DIR, { intermediates: true });
    }
  } catch {}
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [activeJobs, setActiveJobs] = useState<ActiveJob[]>([]);
  const [queuedJobs, setQueuedJobs] = useState<QueuedJob[]>([]);
  const [completedDownloads, setCompletedDownloads] = useState<
    CompletedDownload[]
  >([]);

  // Mutable refs for closure-safe access
  const activeJobsRef = useRef<ActiveJob[]>([]);
  const queueRef = useRef<QueuedJob[]>([]);
  const pollTimers = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const backgroundJobs = useRef<Set<string>>(new Set());

  activeJobsRef.current = activeJobs;

  useEffect(() => {
    loadPersistedDownloads().then(setCompletedDownloads);
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const stopPolling = (jobId: string) => {
    if (pollTimers.current[jobId]) {
      clearInterval(pollTimers.current[jobId]);
      delete pollTimers.current[jobId];
    }
  };

  const runningCount = () =>
    activeJobsRef.current.filter(
      (j) => j.status !== "failed" && j.status !== "cancelled",
    ).length;

  // ── Forward refs (mutual recursion between processQueue / _doStart) ──────

  const processQueueRef = useRef<() => void>(null!);
  const doStartRef = useRef<(
    url: string,
    formatId: string,
    title: string,
    thumbnail?: string,
    outputExt?: string,
  ) => Promise<void>>(null!);

  // ── processQueue ──────────────────────────────────────────────────────────

  processQueueRef.current = () => {
    const slots = MAX_CONCURRENT - runningCount();
    if (slots <= 0 || queueRef.current.length === 0) return;
    const toStart = queueRef.current.splice(0, slots);
    setQueuedJobs([...queueRef.current]);
    toStart.forEach((job) =>
      doStartRef.current(
        job.url,
        job.formatId,
        job.title,
        job.thumbnail,
        job.outputExt,
      ),
    );
  };

  // ── handleCompletion ──────────────────────────────────────────────────────

  const handleCompletion = async (
    jobId: string,
    downloadToken: string,
    title: string,
    thumbnail?: string,
  ) => {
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
      try {
        await ensureFilesDir();
        const dest = FILES_DIR + fileName;
        const result = await FileSystem.downloadAsync(
          api.fileUrl(downloadToken),
          dest,
        );
        localPath = result.uri;
      } catch (e) {
        console.error("[store] downloadAsync failed:", e);
      }

      if (localPath && settingsRef.current.autoSaveGallery) {
        try {
          const { status } = await MediaLibrary.requestPermissionsAsync();
          if (status === "granted") {
            await MediaLibrary.saveToLibraryAsync(localPath);
            savedToGallery = true;
          }
        } catch (e) {
          console.error("[store] saveToLibraryAsync failed:", e);
        }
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
    processQueueRef.current();
  };

  // ── startPolling ──────────────────────────────────────────────────────────

  const startPolling = (jobId: string, title: string, thumbnail?: string) => {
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
        } else if (job.status === "failed") {
          stopPolling(jobId);
          // Keep job in activeJobs with failed status — user can retry
          setActiveJobs((prev) =>
            prev.map((j) =>
              j.jobId === jobId ? { ...j, status: "failed" } : j,
            ),
          );
          processQueueRef.current();
        } else if (job.status === "cancelled") {
          stopPolling(jobId);
          setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
          processQueueRef.current();
        }
      } catch {
        // ignore transient errors
      }
    }, 2000);
  };

  // ── _doStartDownload ──────────────────────────────────────────────────────

  doStartRef.current = async (
    url: string,
    formatId: string,
    title: string,
    thumbnail?: string,
    outputExt?: string,
  ) => {
    try {
      const { jobId } = await api.createJob(url, formatId, outputExt);

      setActiveJobs((prev) => [
        ...prev,
        {
          jobId,
          url,
          formatId,
          outputExt,
          title,
          thumbnail,
          progress: 0,
          status: "waiting",
          stage: "waiting",
          downloadToken: null,
        },
      ]);

      if (AppState.currentState === "active") {
        startPolling(jobId, title, thumbnail);
      } else {
        backgroundJobs.current.add(jobId);
        DownloadService.startBackgroundJob(
          jobId,
          title,
          thumbnail ?? null,
          API_BASE_URL,
        );
      }
    } catch (e) {
      console.error("[store] createJob failed:", e);
    }
  };

  // ── Background service events ─────────────────────────────────────────────

  useEffect(() => {
    const progressSub = DownloadService.addProgressListener(
      ({ jobId, progress, stage }) => {
        setActiveJobs((prev) =>
          prev.map((j) =>
            j.jobId === jobId
              ? {
                  ...j,
                  progress,
                  stage: stage as DownloadStage,
                  status: "active",
                }
              : j,
          ),
        );
      },
    );

    const completedSub = DownloadService.addCompletedListener(
      ({ jobId, title, savedToGallery }) => {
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
          const next = prev.filter((j) => j.jobId !== jobId);
          setTimeout(() => processQueueRef.current(), 0);
          return next;
        });
      },
    );

    const failedSub = DownloadService.addFailedListener(({ jobId }) => {
      backgroundJobs.current.delete(jobId);
      setActiveJobs((prev) =>
        prev.map((j) =>
          j.jobId === jobId ? { ...j, status: "failed" } : j,
        ),
      );
      setTimeout(() => processQueueRef.current(), 0);
    });

    return () => {
      progressSub.remove();
      completedSub.remove();
      failedSub.remove();
    };
  }, []);

  // ── Background handoff ────────────────────────────────────────────────────

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "background" || nextState === "inactive") {
        setActiveJobs((prev) => {
          for (const job of prev) {
            if (
              !backgroundJobs.current.has(job.jobId) &&
              job.status !== "failed" &&
              job.status !== "completed" &&
              job.status !== "cancelled"
            ) {
              stopPolling(job.jobId);
              backgroundJobs.current.add(job.jobId);
              DownloadService.startBackgroundJob(
                job.jobId,
                job.title,
                job.thumbnail ?? null,
                API_BASE_URL,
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

  // ── Public actions ────────────────────────────────────────────────────────

  const startDownload = useCallback(
    async (
      url: string,
      formatId: string,
      title: string,
      thumbnail?: string,
      outputExt?: string,
    ) => {
      if (settingsRef.current.notifications) {
        await requestNotificationPermission();
      }

      if (runningCount() < MAX_CONCURRENT) {
        await doStartRef.current(url, formatId, title, thumbnail, outputExt);
      } else {
        queueRef.current.push({ url, formatId, title, thumbnail, outputExt });
        setQueuedJobs([...queueRef.current]);
      }
    },
    [],
  );

  const cancelJob = useCallback(async (jobId: string) => {
    stopPolling(jobId);
    if (backgroundJobs.current.has(jobId)) {
      DownloadService.cancelBackgroundJob(jobId);
      backgroundJobs.current.delete(jobId);
    }
    await api.deleteJob(jobId).catch(() => {});
    setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
    processQueueRef.current();
  }, []);

  const retryDownload = useCallback((jobId: string) => {
    const job = activeJobsRef.current.find((j) => j.jobId === jobId);
    if (!job) return;
    setActiveJobs((prev) => prev.filter((j) => j.jobId !== jobId));
    // Schedule start after state update
    setTimeout(() => {
      doStartRef.current(
        job.url,
        job.formatId,
        job.title,
        job.thumbnail,
        job.outputExt,
      );
    }, 0);
  }, []);

  const removeDownload = useCallback((jobId: string) => {
    setCompletedDownloads((prev) => {
      const item = prev.find((d) => d.jobId === jobId);
      if (item?.localPath) {
        FileSystem.deleteAsync(item.localPath, { idempotent: true }).catch(
          () => {},
        );
      }
      const next = prev.filter((d) => d.jobId !== jobId);
      savePersistedDownloads(next);
      return next;
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        activeJobs,
        queuedJobs,
        completedDownloads,
        startDownload,
        cancelJob,
        retryDownload,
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
