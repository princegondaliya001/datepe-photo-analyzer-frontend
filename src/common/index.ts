import type { ApiErrorPayload } from "@/types";

export async function parseApiErrorMessage(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const payload = (await response.json()) as ApiErrorPayload;
    if (typeof payload.error === "string" && payload.error.trim().length > 0) {
      return payload.error;
    }
  } catch {
    // Response was not JSON; fall back to status-based message.
  }

  return `${fallbackMessage} (HTTP ${response.status})`;
}

export function normalizeUnknownError(
  error: unknown,
  fallbackMessage: string
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallbackMessage;
}
