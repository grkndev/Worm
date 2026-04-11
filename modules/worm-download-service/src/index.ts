import { EventEmitter, requireNativeModule } from "expo-modules-core";

export type BackgroundJobState = {
  jobId: string;
  title: string;
  progress: number;
  stage: string;
  status: string;
};

export type DownloadProgressEvent = {
  jobId: string;
  progress: number;
  stage: string;
};

export type DownloadCompletedEvent = {
  jobId: string;
  title: string;
  savedToGallery: boolean;
};

export type DownloadFailedEvent = {
  jobId: string;
  error: string;
};

const NativeModule = requireNativeModule("WormDownloadService");
const emitter = new EventEmitter(NativeModule);

export const DownloadService = {
  startBackgroundJob(
    jobId: string,
    title: string,
    thumbnail: string | null,
    apiBaseUrl: string
  ): void {
    NativeModule.startBackgroundJob(jobId, title, thumbnail ?? "", apiBaseUrl);
  },

  cancelBackgroundJob(jobId: string): void {
    NativeModule.cancelBackgroundJob(jobId);
  },

  getActiveBackgroundJobs(): Promise<BackgroundJobState[]> {
    return NativeModule.getActiveBackgroundJobs();
  },

  addProgressListener(
    callback: (event: DownloadProgressEvent) => void
  ) {
    return emitter.addListener("onDownloadProgress", callback);
  },

  addCompletedListener(
    callback: (event: DownloadCompletedEvent) => void
  ) {
    return emitter.addListener("onDownloadCompleted", callback);
  },

  addFailedListener(
    callback: (event: DownloadFailedEvent) => void
  ) {
    return emitter.addListener("onDownloadFailed", callback);
  },
};
