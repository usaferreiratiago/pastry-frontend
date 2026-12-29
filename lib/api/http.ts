export type ApiErrorKind =
  | "network"
  | "unauthorized"
  | "forbidden"
  | "notFound"
  | "conflict"
  | "invalid"
  | "server";

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    public readonly status = 0,
    message = kind,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function kindForStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "invalid";
  return "server";
}

export function asApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError("network");
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

interface ClientOptions {
  /** The API root without "/api/v1". */
  baseUrl: string;
  tenantId?: string;
  getTokens: () => Tokens | null;
  setTokens: (tokens: Tokens | null) => void;
  /** The refresh token no longer works: the person has to sign in again. */
  onExpired: () => void;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export type HttpClient = ReturnType<typeof createHttpClient>;

/** Talks to the API: bearer token on every call, and one silent token refresh when the server answers 401. */
export function createHttpClient(options: ClientOptions) {
  const doFetch = options.fetch ?? fetch;
  let refreshing: Promise<boolean> | null = null;

  async function send(
    method: string,
    path: string,
    body: unknown,
    token: string | null,
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? 15_000,
    );
    try {
      return await doFetch(`${options.baseUrl}/api/v1${path}`, {
        method,
        headers: {
          Accept: "application/json",
          ...(body === undefined
            ? null
            : { "Content-Type": "application/json" }),
          ...(token ? { Authorization: `Bearer ${token}` } : null),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new ApiError("network");
    } finally {
      clearTimeout(timer);
    }
  }

  async function read<T>(response: Response): Promise<T> {
    const text = await response.text().catch(() => "");
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!response.ok) {
      const raw = (json as { message?: unknown } | null)?.message;
      const message = Array.isArray(raw)
        ? raw.map((item) => String(item)).join(", ")
        : typeof raw === "string"
          ? raw
          : `HTTP ${response.status}`;
      const kind: ApiErrorKind = kindForStatus(response.status);
      const errMessage = message || `HTTP ${response.status}`;
      throw new ApiError(kind, response.status, errMessage);
    }
    return json as T;
  }

  function refresh(): Promise<boolean> {
    refreshing ??= (async () => {
      const current = options.getTokens();
      if (!current) return false;
      try {
        const response = await send(
          "POST",
          "/auth/refresh",
          { refreshToken: current.refreshToken, tenantId: options.tenantId },
          null,
        );
        const next = await read<Tokens>(response);
        options.setTokens({
          accessToken: next.accessToken,
          refreshToken: next.refreshToken,
        });
        return true;
      } catch (error) {
        // Offline is not a reason to sign anyone out.
        if (asApiError(error).kind === "network") throw error;
        options.setTokens(null);
        options.onExpired();
        return false;
      }
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    auth = true,
  ): Promise<T> {
    const token = auth ? (options.getTokens()?.accessToken ?? null) : null;
    const response = await send(method, path, body, token);
    if (response.status === 401 && auth) {
      if (await refresh())
        return read<T>(
          await send(
            method,
            path,
            body,
            options.getTokens()?.accessToken ?? null,
          ),
        );
      throw new ApiError("unauthorized", 401);
    }
    return read<T>(response);
  }

  return {
    get: <T>(path: string) => request<T>("GET", path),
    post: <T>(path: string, body?: unknown) =>
      request<T>("POST", path, body ?? {}),
    patch: <T>(path: string, body?: unknown) =>
      request<T>("PATCH", path, body ?? {}),
    postPublic: <T>(path: string, body: unknown) =>
      request<T>("POST", path, body, false),
  };
}
