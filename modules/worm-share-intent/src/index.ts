import { EventEmitter, requireNativeModule } from "expo-modules-core";

export type ShareReceivedEvent = {
  url: string;
};

const NativeModule = requireNativeModule("WormShareIntent");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const emitter = new EventEmitter<any>(NativeModule);

export const ShareIntent = {
  /**
   * Returns the URL from the intent that launched the app cold (if any).
   * Call once on app start. Returns null if the app was not launched via share.
   */
  getInitialSharedUrl(): string | null {
    return NativeModule.getInitialSharedUrl();
  },

  /**
   * Listen for share intents when the app is already running (warm start).
   */
  addShareListener(callback: (event: ShareReceivedEvent) => void) {
    return emitter.addListener("onShareReceived", callback);
  },
};
