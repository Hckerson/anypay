export function secondsUntil(expiresAt: string, nowMs: number): number {
  const milliseconds = Date.parse(expiresAt) - nowMs;
  return milliseconds <= 0 ? 0 : Math.ceil(milliseconds / 1000);
}

export function countdownLabel(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
