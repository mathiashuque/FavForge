type MetricValue = string | number | boolean;

/**
 * Emits one privacy-safe JSON event for provider log drains/metrics extraction.
 * Callers must pass only bounded aggregate values — never URLs, filenames, signed URLs, or bytes.
 */
export function emitMetric(event: string, fields: Record<string, MetricValue>): void {
  console.info(JSON.stringify({ source: "favforge", event, ...fields }));
}
