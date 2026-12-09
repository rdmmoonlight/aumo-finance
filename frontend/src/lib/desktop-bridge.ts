type BridgeMessage<TPayload = unknown> = {
  type: string;
  requestId?: string;
  payload?: TPayload;
};

declare global {
  interface Window {
    chrome?: {
      webview?: {
        postMessage: (message: unknown) => void;
        addEventListener: (
          eventName: "message",
          handler: (event: { data: unknown }) => void
        ) => void;
        removeEventListener: (
          eventName: "message",
          handler: (event: { data: unknown }) => void
        ) => void;
      };
    };
  }
}

export function isRunningInDesktop(): boolean {
  return Boolean(window.chrome?.webview);
}

export function postToHost<TPayload>(type: string, payload?: TPayload, requestId?: string): void {
  const webview = window.chrome?.webview;
  if (!webview) {
    console.warn(`[DesktopBridge] Bukan di WebView2. Pesan diabaikan: ${type}`);
    return;
  }

  webview.postMessage({
    type,
    requestId,
    payload,
  });
}

export function subscribeHostMessages(
  onMessage: (msg: BridgeMessage) => void
): () => void {
  const webview = window.chrome?.webview;
  if (!webview) {
    return () => {};
  }

  const listener = (event: { data: unknown }) => {
    const data = event.data;
    if (typeof data === "string") {
      try {
        onMessage(JSON.parse(data) as BridgeMessage);
      } catch {
        // Abaikan jika bukan JSON valid
      }
      return;
    }

    if (data && typeof data === "object") {
      onMessage(data as BridgeMessage);
    }
  };

  webview.addEventListener("message", listener);
  return () => webview.removeEventListener("message", listener);
}