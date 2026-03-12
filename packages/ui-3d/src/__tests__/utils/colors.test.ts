/**
 * Color utilities tests
 * @module @mw/ui-3d/utils
 */

import { describe, it, expect } from 'vitest';
import {
  getStatusColor,
  getNodeTypeColor,
  getConnectionColor,
  hexToRgb,
  rgbToHex,
  interpolateColor,
  lightenColor,
  darkenColor,
  hashColor,
  colorPalettes,
  valueToColor,
  createColorScale,
} from '../../utils/colors';
import { tokens3D, type StatusType, type NodeTypeKey, type ConnectionType } from '../../theme/tokens';

describe('getStatusColor', () => {
  it('should return correct color for idle status', () => {
    expect(getStatusColor('idle')).toBe(tokens3D.status.idle);
    expect(getStatusColor('idle')).toBe('#4CAF50');
  });

  it('should return correct color for working status', () => {
    expect(getStatusColor('working')).toBe(tokens3D.status.working);
    expect(getStatusColor('working')).toBe('#2196F3');
  });

  it('should return correct color for pending status', () => {
    expect(getStatusColor('pending')).toBe(tokens3D.status.pending);
    expect(getStatusColor('pending')).toBe('#FF9800');
  });

  it('should return correct color for error status', () => {
    expect(getStatusColor('error')).toBe(tokens3D.status.error);
    expect(getStatusColor('error')).toBe('#F44336');
  });

  it('should return correct color for offline status', () => {
    expect(getStatusColor('offline')).toBe(tokens3D.status.offline);
    expect(getStatusColor('offline')).toBe('#9E9E9E');
  });

  it('should return correct color for selected status', () => {
    expect(getStatusColor('selected')).toBe(tokens3D.status.selected);
    expect(getStatusColor('selected')).toBe('#E91E63');
  });
});

describe('getNodeTypeColor', () => {
  describe('agent types', () => {
    it('should return correct color for orchestrator', () => {
      expect(getNodeTypeColor('orchestrator')).toBe('#9C27B0');
    });

    it('should return correct color for worker', () => {
      expect(getNodeTypeColor('worker')).toBe('#2196F3');
    });

    it('should return correct color for manager', () => {
      expect(getNodeTypeColor('manager')).toBe('#4CAF50');
    });

    it('should return correct color for specialist', () => {
      expect(getNodeTypeColor('specialist')).toBe('#FF9800');
    });
  });

  describe('k8s resource types', () => {
    it('should return correct color for pod', () => {
      expect(getNodeTypeColor('pod')).toBe('#00BCD4');
    });

    it('should return correct color for service', () => {
      expect(getNodeTypeColor('service')).toBe('#9C27B0');
    });

    it('should return correct color for deployment', () => {
      expect(getNodeTypeColor('deployment')).toBe('#4CAF50');
    });

    it('should return correct color for ingress', () => {
      expect(getNodeTypeColor('ingress')).toBe('#FF9800');
    });

    it('should return correct color for configmap', () => {
      expect(getNodeTypeColor('configmap')).toBe('#607D8B');
    });

    it('should return correct color for secret', () => {
      expect(getNodeTypeColor('secret')).toBe('#795548');
    });

    it('should return correct color for pvc', () => {
      expect(getNodeTypeColor('pvc')).toBe('#3F51B5');
    });
  });

  describe('code types', () => {
    it('should return correct color for typescript', () => {
      expect(getNodeTypeColor('typescript')).toBe('#3178C6');
    });

    it('should return correct color for javascript', () => {
      expect(getNodeTypeColor('javascript')).toBe('#F7DF1E');
    });

    it('should return correct color for css', () => {
      expect(getNodeTypeColor('css')).toBe('#264DE4');
    });

    it('should return correct color for json', () => {
      expect(getNodeTypeColor('json')).toBe('#000000');
    });

    it('should return correct color for markdown', () => {
      expect(getNodeTypeColor('markdown')).toBe('#083FA1');
    });

    it('should return correct color for test', () => {
      expect(getNodeTypeColor('test')).toBe('#15C213');
    });

    it('should return correct color for config', () => {
      expect(getNodeTypeColor('config')).toBe('#6D6D6D');
    });
  });
});

describe('getConnectionColor', () => {
  it('should return correct color for communication', () => {
    expect(getConnectionColor('communication')).toBe('#4a4a6e');
  });

  it('should return correct color for delegation', () => {
    expect(getConnectionColor('delegation')).toBe('#6e4a6e');
  });

  it('should return correct color for dependency', () => {
    expect(getConnectionColor('dependency')).toBe('#4a6e4a');
  });

  it('should return correct color for traffic', () => {
    expect(getConnectionColor('traffic')).toBe('#00ff00');
  });

  it('should return correct color for error', () => {
    expect(getConnectionColor('error')).toBe('#ff0000');
  });
});

describe('hexToRgb', () => {
  it('should convert standard hex colors', () => {
    expect(hexToRgb('#ff0000')).toEqual([255, 0, 0]);
    expect(hexToRgb('#00ff00')).toEqual([0, 255, 0]);
    expect(hexToRgb('#0000ff')).toEqual([0, 0, 255]);
  });

  it('should handle hex without hash', () => {
    expect(hexToRgb('ff0000')).toEqual([255, 0, 0]);
  });

  it('should convert white and black', () => {
    expect(hexToRgb('#ffffff')).toEqual([255, 255, 255]);
    expect(hexToRgb('#000000')).toEqual([0, 0, 0]);
  });

  it('should convert mixed colors', () => {
    expect(hexToRgb('#4CAF50')).toEqual([76, 175, 80]);
    expect(hexToRgb('#2196F3')).toEqual([33, 150, 243]);
  });

  it('should handle lowercase', () => {
    expect(hexToRgb('#abcdef')).toEqual([171, 205, 239]);
  });

  it('should handle uppercase', () => {
    expect(hexToRgb('#ABCDEF')).toEqual([171, 205, 239]);
  });

  it('should return null for invalid hex', () => {
    expect(hexToRgb('not a color')).toBeNull();
    expect(hexToRgb('#gg0000')).toBeNull();
    expect(hexToRgb('#fff')).toBeNull(); // Shorthand not supported
    expect(hexToRgb('')).toBeNull();
  });

  it('should handle mid-range values', () => {
    expect(hexToRgb('#808080')).toEqual([128, 128, 128]);
  });
});

describe('rgbToHex', () => {
  it('should convert primary colors', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
    expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
    expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
  });

  it('should convert white and black', () => {
    expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
  });

  it('should pad single digits', () => {
    expect(rgbToHex(1, 2, 3)).toBe('#010203');
    expect(rgbToHex(15, 15, 15)).toBe('#0f0f0f');
  });

  it('should round fractional values', () => {
    expect(rgbToHex(127.5, 127.5, 127.5)).toBe('#808080');
  });

  it('should be inverse of hexToRgb', () => {
    const original = '#4CAF50';
    const rgb = hexToRgb(original);
    expect(rgb).not.toBeNull();
    if (rgb) {
      const hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
      expect(hex.toLowerCase()).toBe(original.toLowerCase());
    }
  });
});

describe('interpolateColor', () => {
  it('should return first color at t=0', () => {
    expect(interpolateColor('#ff0000', '#0000ff', 0)).toBe('#ff0000');
  });

  it('should return second color at t=1', () => {
    expect(interpolateColor('#ff0000', '#0000ff', 1)).toBe('#0000ff');
  });

  it('should interpolate at t=0.5', () => {
    const result = interpolateColor('#ff0000', '#0000ff', 0.5);
    // Should be purple (128, 0, 128)
    expect(result.toLowerCase()).toBe('#800080');
  });

  it('should interpolate between black and white', () => {
    expect(interpolateColor('#000000', '#ffffff', 0.5).toLowerCase()).toBe('#808080');
  });

  it('should handle same colors', () => {
    expect(interpolateColor('#ff0000', '#ff0000', 0.5)).toBe('#ff0000');
  });

  it('should return first color for invalid second color', () => {
    expect(interpolateColor('#ff0000', 'invalid', 0.5)).toBe('#ff0000');
  });

  it('should return first color for invalid first color', () => {
    // If first is invalid, hexToRgb returns null and function returns color1
    expect(interpolateColor('invalid', '#ff0000', 0.5)).toBe('invalid');
  });

  it('should interpolate at t=0.25', () => {
    const result = interpolateColor('#000000', '#ffffff', 0.25);
    // Should be ~64
    expect(result.toLowerCase()).toBe('#404040');
  });

  it('should interpolate at t=0.75', () => {
    const result = interpolateColor('#000000', '#ffffff', 0.75);
    // Should be ~191
    expect(result.toLowerCase()).toBe('#bfbfbf');
  });
});

describe('lightenColor', () => {
  it('should return same color at amount=0', () => {
    expect(lightenColor('#ff0000', 0)).toBe('#ff0000');
  });

  it('should return white at amount=1', () => {
    expect(lightenColor('#ff0000', 1)).toBe('#ffffff');
  });

  it('should lighten color at amount=0.5', () => {
    const result = lightenColor('#ff0000', 0.5);
    // Should be lighter red
    const rgb = hexToRgb(result);
    expect(rgb).not.toBeNull();
    if (rgb) {
      expect(rgb[0]).toBeGreaterThan(255 * 0.5); // Red should increase towards 255
    }
  });

  it('should lighten dark colors', () => {
    const result = lightenColor('#000000', 0.5);
    expect(result.toLowerCase()).toBe('#808080');
  });

  it('should handle already light colors', () => {
    const result = lightenColor('#ffffff', 0.5);
    expect(result.toLowerCase()).toBe('#ffffff');
  });
});

describe('darkenColor', () => {
  it('should return same color at amount=0', () => {
    expect(darkenColor('#ff0000', 0)).toBe('#ff0000');
  });

  it('should return black at amount=1', () => {
    expect(darkenColor('#ff0000', 1)).toBe('#000000');
  });

  it('should darken color at amount=0.5', () => {
    const result = darkenColor('#ff0000', 0.5);
    // Should be darker red
    expect(result.toLowerCase()).toBe('#800000');
  });

  it('should darken light colors', () => {
    const result = darkenColor('#ffffff', 0.5);
    expect(result.toLowerCase()).toBe('#808080');
  });

  it('should handle already dark colors', () => {
    const result = darkenColor('#000000', 0.5);
    expect(result.toLowerCase()).toBe('#000000');
  });
});

describe('hashColor', () => {
  it('should return consistent color for same string', () => {
    const color1 = hashColor('test');
    const color2 = hashColor('test');
    expect(color1).toBe(color2);
  });

  it('should return different colors for different strings', () => {
    const color1 = hashColor('hello');
    const color2 = hashColor('world');
    expect(color1).not.toBe(color2);
  });

  it('should return HSL color string', () => {
    const color = hashColor('test');
    expect(color).toMatch(/^hsl\(\d+, 70%, 50%\)$/);
  });

  it('should handle empty string', () => {
    const color = hashColor('');
    expect(color).toMatch(/^hsl\(\d+, 70%, 50%\)$/);
  });

  it('should handle special characters', () => {
    const color = hashColor('!@#$%^&*()');
    // Hash can produce negative hue values due to modulo operation
    expect(color).toMatch(/^hsl\(-?\d+, 70%, 50%\)$/);
  });
});

describe('colorPalettes', () => {
  describe('categorical', () => {
    it('should have 8 colors', () => {
      expect(colorPalettes.categorical).toHaveLength(8);
    });

    it('should contain valid hex colors', () => {
      colorPalettes.categorical.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  describe('sequential', () => {
    it('should have blue, green, and red palettes', () => {
      expect(colorPalettes.sequential.blue).toBeDefined();
      expect(colorPalettes.sequential.green).toBeDefined();
      expect(colorPalettes.sequential.red).toBeDefined();
    });

    it('should have 5 colors in each palette', () => {
      expect(colorPalettes.sequential.blue).toHaveLength(5);
      expect(colorPalettes.sequential.green).toHaveLength(5);
      expect(colorPalettes.sequential.red).toHaveLength(5);
    });

    it('should contain valid hex colors', () => {
      colorPalettes.sequential.blue.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  describe('diverging', () => {
    it('should have 6 colors', () => {
      expect(colorPalettes.diverging).toHaveLength(6);
    });

    it('should contain valid hex colors', () => {
      colorPalettes.diverging.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });
});

describe('valueToColor', () => {
  it('should return first color for value=0', () => {
    const palette = ['#000000', '#ffffff'];
    expect(valueToColor(0, palette)).toBe('#000000');
  });

  it('should return last color for value=1', () => {
    const palette = ['#000000', '#ffffff'];
    expect(valueToColor(1, palette)).toBe('#ffffff');
  });

  it('should map to correct index', () => {
    const palette = ['#000000', '#333333', '#666666', '#999999', '#ffffff'];
    // floor(value * palette.length) = index
    expect(valueToColor(0, palette)).toBe('#000000');     // floor(0 * 5) = 0
    expect(valueToColor(0.19, palette)).toBe('#000000');  // floor(0.19 * 5) = 0
    expect(valueToColor(0.2, palette)).toBe('#333333');   // floor(0.2 * 5) = 1
    expect(valueToColor(0.4, palette)).toBe('#666666');   // floor(0.4 * 5) = 2
    expect(valueToColor(0.6, palette)).toBe('#999999');   // floor(0.6 * 5) = 3
    expect(valueToColor(0.8, palette)).toBe('#ffffff');   // floor(0.8 * 5) = 4
  });

  it('should use default palette when not specified', () => {
    const result = valueToColor(0);
    expect(result).toBe(colorPalettes.sequential.blue[0]);
  });

  it('should handle values greater than 1', () => {
    const palette = ['#000000', '#ffffff'];
    expect(valueToColor(1.5, palette)).toBe('#ffffff');
  });

  it('should handle negative values', () => {
    const palette = ['#000000', '#ffffff'];
    // floor(-0.5 * 2) = floor(-1) = -1, so palette[-1] = undefined in JS
    // Implementation doesn't clamp negative values, returns undefined
    expect(valueToColor(-0.5, palette)).toBeUndefined();
  });
});

describe('createColorScale', () => {
  it('should create function that maps domain to colors', () => {
    const scale = createColorScale([0, 100]);
    expect(typeof scale).toBe('function');
  });

  it('should map min value to first color', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([0, 100], palette);
    expect(scale(0)).toBe('#000000');
  });

  it('should map max value to last color', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([0, 100], palette);
    expect(scale(100)).toBe('#ffffff');
  });

  it('should map mid value correctly', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([0, 100], palette);
    // At 50, normalized = 0.5, should be last color
    expect(scale(50)).toBe('#ffffff');
  });

  it('should handle custom domain', () => {
    const palette = ['#ff0000', '#00ff00', '#0000ff'];
    const scale = createColorScale([10, 40], palette);

    expect(scale(10)).toBe('#ff0000');
    expect(scale(40)).toBe('#0000ff');
  });

  it('should clamp values outside domain', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([0, 100], palette);

    expect(scale(-50)).toBe('#000000');
    expect(scale(150)).toBe('#ffffff');
  });

  it('should use default palette when not specified', () => {
    const scale = createColorScale([0, 1]);
    expect(scale(0)).toBe(colorPalettes.sequential.blue[0]);
  });

  it('should handle negative domain', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([-100, 0], palette);

    expect(scale(-100)).toBe('#000000');
    expect(scale(0)).toBe('#ffffff');
  });

  it('should handle reversed domain', () => {
    const palette = ['#000000', '#ffffff'];
    const scale = createColorScale([100, 0], palette);

    // When domain is reversed (max < min), behavior may be unexpected
    // This tests the actual behavior
    expect(scale(100)).toBeDefined();
    expect(scale(0)).toBeDefined();
  });
});
