import { API_BASE_URL } from "@/constants/config";

export type Format = {
  formatId: string;
  ext: string;
  height: number | null;
  fps: number | null;
  vcodec: string;
  acodec: string;
  fileSizeBytes: number | null;
  note: string;
  hasVideo: boolean;
  hasAudio: boolean;
};

export type InspectResult = {
  title: string;
  duration: number;
  thumbnail: string;
  uploader: string;
  formats: Format[];
};

export type JobStatus =
  | "waiting"
  | "active"
  | "completed"
  | "failed"
  | "cancelled";

export type DownloadStage =
  | "waiting"
  | "video"
  | "audio"
  | "merging"
  | "saving"
  | "done";

export type Job = {
  jobId: string;
  status: JobStatus;
  progress: number;
  stage?: DownloadStage;
  downloadToken: string | null;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
};

export function deriveStage(progress: number, status: JobStatus): DownloadStage {
  if (status === "waiting") return "waiting";
  if (status === "completed") return "done";
  if (progress < 33) return "video";
  if (progress < 66) return "audio";
  if (progress < 90) return "merging";
  return "saving";
}

export type FileInfo = {
  jobId: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  completedAt: string;
  available: boolean;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });
  } catch (e: any) {
    if (e?.name === "AbortError") throw new Error("Request timed out");
    throw new Error(e?.message ?? "Network error");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  inspect: (url: string) =>
    request<InspectResult>("/inspect", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),

  createJob: (url: string, formatId: string, outputExt?: string) =>
    request<{ jobId: string }>("/jobs", {
      method: "POST",
      body: JSON.stringify({ url, formatId, ...(outputExt ? { outputExt } : {}) }),
    }),

  getJob: (jobId: string) => request<Job>(`/jobs/${jobId}`),

  deleteJob: (jobId: string) =>
    fetch(`${API_BASE_URL}/jobs/${jobId}`, { method: "DELETE" }),

  getFileInfo: (token: string) => request<FileInfo>(`/file/${token}/info`),

  fileUrl: (token: string) => `${API_BASE_URL}/file/${token}`,
};
