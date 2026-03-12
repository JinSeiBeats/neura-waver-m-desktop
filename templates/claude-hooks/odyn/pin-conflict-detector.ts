/**
 * Pin Conflict Detector
 *
 * Scans device firmware config files for GPIO pin assignments
 * and detects conflicts (same pin used for multiple purposes).
 */

interface PinAssignment {
  pin: number;
  purpose: string;
  file: string;
}

interface ConflictResult {
  hasConflicts: boolean;
  conflicts: Array<{
    pin: number;
    assignments: PinAssignment[];
  }>;
}

/**
 * Parse a Python config file for GPIO pin assignments.
 * Looks for patterns like: GPIO_PIN = 18, fan_pwm_pins = [12, 13]
 */
export function parsePinAssignments(content: string, filePath: string): PinAssignment[] {
  const assignments: PinAssignment[] = [];
  // Match patterns like: SOMETHING_PIN = 18
  const singlePinPattern = /(\w+(?:_PIN|_GPIO|_pin|_gpio))\s*[:=]\s*(\d+)/g;
  // Match patterns like: [12, 13, 18]
  const listPinPattern = /(\w+(?:_pins|_PINS))\s*[:=]\s*\[([^\]]+)\]/g;

  let match;
  while ((match = singlePinPattern.exec(content)) !== null) {
    assignments.push({ pin: parseInt(match[2]), purpose: match[1], file: filePath });
  }
  while ((match = listPinPattern.exec(content)) !== null) {
    const pins = match[2].split(",").map((s) => parseInt(s.trim())).filter((n) => !isNaN(n));
    for (const pin of pins) {
      assignments.push({ pin, purpose: match[1], file: filePath });
    }
  }
  return assignments;
}

export function detectConflicts(assignments: PinAssignment[]): ConflictResult {
  const byPin = new Map<number, PinAssignment[]>();
  for (const a of assignments) {
    if (!byPin.has(a.pin)) byPin.set(a.pin, []);
    byPin.get(a.pin)!.push(a);
  }
  const conflicts = Array.from(byPin.entries())
    .filter(([, assigns]) => assigns.length > 1)
    .map(([pin, assignments]) => ({ pin, assignments }));
  return { hasConflicts: conflicts.length > 0, conflicts };
}
