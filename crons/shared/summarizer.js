/**
 * @module summarizer
 * @description Utility functions for formatting cron results,
 * durations, severity indicators, and trend arrows.
 */

/**
 * Produce a one-line summary string from a CronResult.
 *
 * @param {import('./cron-module.js').CronResult} result
 * @returns {string}
 */
export function summarizeCronResult(result) {
  const icon = severityEmoji(result.severity || 'ok');
  const status = result.success ? 'passed' : 'failed';
  const findingCount = Array.isArray(result.findings) ? result.findings.length : 0;
  const findingSuffix = findingCount > 0 ? ` (${findingCount} finding${findingCount !== 1 ? 's' : ''})` : '';

  return `${icon} ${status}${findingSuffix} -- ${result.summary}`;
}

/**
 * Format a duration in milliseconds to a human-readable string.
 *
 * - Under 60s: "1.2s" or "45.3s"
 * - 60s and above: "2m 15s"
 *
 * @param {number} ms - Duration in milliseconds
 * @returns {string}
 */
export function formatDuration(ms) {
  const totalSeconds = ms / 1000;

  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(1)}s`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);

  return `${minutes}m ${seconds}s`;
}

/**
 * Return a text indicator for a severity level.
 *
 * @param {'ok'|'warning'|'critical'} severity
 * @returns {string}
 */
export function severityEmoji(severity) {
  switch (severity) {
    case 'ok':       return '[ok]';
    case 'warning':  return '[warn]';
    case 'critical': return '[CRIT]';
    default:         return '[??]';
  }
}

/**
 * Return a trend arrow comparing a current value to a previous value.
 *
 * @param {number} current  - Current numeric value
 * @param {number} previous - Previous numeric value
 * @returns {string} Arrow character indicating direction
 */
export function trendArrow(current, previous) {
  if (current > previous) return '^';
  if (current < previous) return 'v';
  return '=';
}
