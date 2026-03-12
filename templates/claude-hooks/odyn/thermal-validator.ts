/**
 * Thermal Configuration Validator
 *
 * Validates fan curves, temperature thresholds, and dew point margins.
 */

interface ThermalValidation {
  valid: boolean;
  warnings: string[];
  errors: string[];
}

export function validateThermalConfig(content: string): ThermalValidation {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Check for emergency shutdown temperature
  const emergencyMatch = content.match(/emergency_shutdown_temp[_c]*\s*[:=]\s*(\d+\.?\d*)/);
  if (emergencyMatch) {
    const temp = parseFloat(emergencyMatch[1]);
    if (temp > 95) errors.push(`Emergency shutdown temp ${temp}C is dangerously high (max recommended: 95C)`);
    if (temp < 60) warnings.push(`Emergency shutdown temp ${temp}C is very conservative`);
  }

  // Check for max temp being below emergency shutdown
  const maxTempMatch = content.match(/max_temp[_c]*\s*[:=]\s*(\d+\.?\d*)/);
  if (maxTempMatch && emergencyMatch) {
    const maxTemp = parseFloat(maxTempMatch[1]);
    const emergencyTemp = parseFloat(emergencyMatch[1]);
    if (maxTemp >= emergencyTemp) {
      errors.push(`max_temp (${maxTemp}C) must be below emergency_shutdown_temp (${emergencyTemp}C)`);
    }
  }

  // Check dew point margin
  const dewMarginMatch = content.match(/dew_point_margin[_c]*\s*[:=]\s*(\d+\.?\d*)/);
  if (dewMarginMatch) {
    const margin = parseFloat(dewMarginMatch[1]);
    if (margin < 2) errors.push(`Dew point margin ${margin}C is too low (minimum: 2C)`);
  }

  // Check fan curve is monotonically increasing
  const fanCurvePoints = [...content.matchAll(/FanCurvePoint\((\d+\.?\d*),\s*(\d+\.?\d*)\)/g)];
  if (fanCurvePoints.length > 0) {
    let lastTemp = -Infinity;
    let lastPwm = -Infinity;
    for (const match of fanCurvePoints) {
      const temp = parseFloat(match[1]);
      const pwm = parseFloat(match[2]);
      if (temp <= lastTemp) errors.push(`Fan curve temperature not monotonically increasing: ${temp}C after ${lastTemp}C`);
      if (pwm < lastPwm) warnings.push(`Fan curve PWM decreased: ${pwm}% at ${temp}C after ${lastPwm}% at ${lastTemp}C`);
      lastTemp = temp;
      lastPwm = pwm;
    }
  }

  return { valid: errors.length === 0, warnings, errors };
}
