import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export function getBackendTarget(): string {
  // Jika berjalan di browser (HTTP/HTTPS), gunakan relative path ""
  // agar otomatis memakai origin domain aktif (mis. https://aumo.render.com)
  // dan diteruskan oleh Nginx reverse proxy ke backend.
  if (
    typeof window !== "undefined" &&
    (window.location.protocol === "http:" ||
      window.location.protocol === "https:")
  ) {
    return "";
  }

  // Fallback khusus desktop app (file:// / Electron) atau SSR
  const target =
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_WEB_API_URL ||
    import.meta.env.VITE_INTERNAL_API_URL ||
    "http://127.0.0.1:5000";

  return target.replace(/\/+$/, "");
}

export const API_BASE_URL = getBackendTarget();
export const getApiBaseUrl = getBackendTarget;

let isRedirecting = false;

const AUTH_EXEMPT_PATHS = new Set([
  "/auth/login",
  "/auth/google-login",
  "/auth/me",
]);

function normalizeRequestPath(requestUrl: string): string {
  const withoutQuery = requestUrl.split("?")[0]?.split("#")[0] || "";
  return withoutQuery.replace(/^\/api\/v1(?=\/|$)/, "") || "/";
}

function isAuthExemptEndpoint(requestUrl: string, method: string): boolean {
  const normalizedPath = normalizeRequestPath(requestUrl);
  if (!AUTH_EXEMPT_PATHS.has(normalizedPath)) {
    return false;
  }
  if (
    normalizedPath === "/auth/login" ||
    normalizedPath === "/auth/google-login"
  ) {
    return method.toUpperCase() === "POST";
  }
  return true;
}

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const requestUrl = typeof args === "string" ? args : args.url;
  const method = typeof args === "string" ? "GET" : args.method || "GET";

  if (!requestUrl || !requestUrl.startsWith("/")) {
    throw new Error(
      `[RTK Query Route Error]: Route "${requestUrl}" wajib diawali dengan slash '/'.`,
    );
  }

  // Evaluasi baseUrl saat request berjalan agar selalu akurat di semua environment
  const dynamicBaseQuery = fetchBaseQuery({
    baseUrl: `${getBackendTarget()}/api/v1`,
    credentials: "include",
    prepareHeaders: (headers, { arg }) => {
      const body = (arg as FetchArgs)?.body;
      if (body instanceof FormData) {
        headers.delete("Content-Type");
        headers.delete("content-type");
      }
      return headers;
    },
  });

  const result = await dynamicBaseQuery(args, api, extraOptions);

  if (result.error) {
    console.warn(
      `⚠ [RTK Query ${result.error.status}]: ${method} ${requestUrl}`,
      result.error,
    );
  }

  if (
    result.error?.status === 401 &&
    typeof window !== "undefined" &&
    !isRedirecting &&
    !isAuthExemptEndpoint(requestUrl, method)
  ) {
    const isFileProtocol = window.location.protocol === "file:";
    const currentPath = isFileProtocol
      ? window.location.hash.replace(/^#/, "") || "/"
      : window.location.pathname;

    const isPublicPath = currentPath === "/" || currentPath.startsWith("/auth");

    if (!isPublicPath) {
      isRedirecting = true;
      const loginUrl = `/auth/login?redirectTo=${encodeURIComponent(currentPath)}`;

      if (isFileProtocol) {
        window.location.hash = `#${loginUrl}`;
      } else {
        window.location.replace(loginUrl);
      }
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  refetchOnMountOrArgChange: false,
  keepUnusedDataFor: 300,
  tagTypes: [
    "Auth",
    "ChartOfAccounts",
    "Journals",
    "JournalEntry",
    "Periods",
    "Dashboard",
    "Reports",
    "Settings",
    "Tools",
    "Notifications",
    "Summary",
    "FinancialStatements",
    "GeneralLedgers",
    "Worksheet",
    "MarketData",
    "AumoBackend",
    "Health",
  ],
  endpoints: () => ({}),
});
