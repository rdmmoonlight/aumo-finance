export function extractRtkErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (!error || typeof error !== "object") {
    return fallbackMessage;
  }

  const err = error as {
    data?: { message?: string };
    message?: string;
  };

  return err.data?.message || err.message || fallbackMessage;
}
