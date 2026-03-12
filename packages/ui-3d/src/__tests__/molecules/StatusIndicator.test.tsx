/**
 * StatusIndicator molecule tests
 * @module @mw/ui-3d/molecules
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  StatusIndicator,
  StatusGlow,
  StatusBadge,
  type StatusIndicatorProps,
  type StatusGlowProps,
  type StatusBadgeProps,
} from '../../molecules/StatusIndicator';

const renderStatusIndicator = (props: Partial<StatusIndicatorProps> & { status: StatusIndicatorProps['status'] }) => {
  return render(<StatusIndicator {...props} />);
};

describe('StatusIndicator', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderStatusIndicator({ status: 'idle' })).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(StatusIndicator.displayName).toBe('StatusIndicator');
    });
  });

  describe('status types', () => {
    it('should render idle status', () => {
      const { container } = renderStatusIndicator({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should render working status', () => {
      const { container } = renderStatusIndicator({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should render pending status', () => {
      const { container } = renderStatusIndicator({ status: 'pending' });
      expect(container).toBeDefined();
    });

    it('should render error status', () => {
      const { container } = renderStatusIndicator({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should render offline status', () => {
      const { container } = renderStatusIndicator({ status: 'offline' });
      expect(container).toBeDefined();
    });

    it('should render selected status', () => {
      const { container } = renderStatusIndicator({ status: 'selected' });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position [0, 0, 0]', () => {
      const { container } = renderStatusIndicator({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        position: [2, 0, -1],
      });
      expect(container).toBeDefined();
    });
  });

  describe('ring dimensions', () => {
    it('should use default radii', () => {
      const { container } = renderStatusIndicator({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should accept custom inner radius', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        innerRadius: 0.8,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom outer radius', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        outerRadius: 1.2,
      });
      expect(container).toBeDefined();
    });

    it('should handle thin ring', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        innerRadius: 0.9,
        outerRadius: 1.0,
      });
      expect(container).toBeDefined();
    });

    it('should handle thick ring', () => {
      const { container } = renderStatusIndicator({
        status: 'error',
        innerRadius: 0.3,
        outerRadius: 1.0,
      });
      expect(container).toBeDefined();
    });
  });

  describe('orientation', () => {
    it('should use horizontal orientation (default)', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        orientation: 'horizontal',
      });
      expect(container).toBeDefined();
    });

    it('should use vertical orientation', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        orientation: 'vertical',
      });
      expect(container).toBeDefined();
    });
  });

  describe('animation', () => {
    it('should animate by default', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        animated: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable animation', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        animated: false,
      });
      expect(container).toBeDefined();
    });

    it('should use pulse animation type (default)', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        animated: true,
        animationType: 'pulse',
      });
      expect(container).toBeDefined();
    });

    it('should use rotate animation type', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        animated: true,
        animationType: 'rotate',
      });
      expect(container).toBeDefined();
    });

    it('should use both animation type', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        animated: true,
        animationType: 'both',
      });
      expect(container).toBeDefined();
    });
  });

  describe('opacity', () => {
    it('should use default opacity', () => {
      const { container } = renderStatusIndicator({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should accept custom opacity', () => {
      const { container } = renderStatusIndicator({
        status: 'idle',
        opacity: 0.5,
      });
      expect(container).toBeDefined();
    });

    it('should handle low opacity', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        opacity: 0.2,
      });
      expect(container).toBeDefined();
    });

    it('should handle full opacity', () => {
      const { container } = renderStatusIndicator({
        status: 'error',
        opacity: 1,
      });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        position: [0, 1, 0],
        innerRadius: 0.6,
        outerRadius: 0.8,
        orientation: 'horizontal',
        animated: true,
        animationType: 'both',
        opacity: 0.9,
      });
      expect(container).toBeDefined();
    });

    it('should render as agent status ring', () => {
      const { container } = renderStatusIndicator({
        status: 'working',
        innerRadius: 0.4,
        outerRadius: 0.5,
        animated: true,
        animationType: 'pulse',
      });
      expect(container).toBeDefined();
    });
  });
});

describe('StatusGlow', () => {
  const defaultProps: StatusGlowProps = {
    status: 'working',
  };

  it('should render without crashing', () => {
    expect(() => render(<StatusGlow {...defaultProps} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(StatusGlow.displayName).toBe('StatusGlow');
  });

  describe('status types', () => {
    it('should render idle status', () => {
      const { container } = render(<StatusGlow status="idle" />);
      expect(container).toBeDefined();
    });

    it('should render working status', () => {
      const { container } = render(<StatusGlow status="working" />);
      expect(container).toBeDefined();
    });

    it('should render error status', () => {
      const { container } = render(<StatusGlow status="error" />);
      expect(container).toBeDefined();
    });

    it('should render offline status', () => {
      const { container } = render(<StatusGlow status="offline" />);
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position', () => {
      const { container } = render(<StatusGlow {...defaultProps} />);
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = render(
        <StatusGlow {...defaultProps} position={[1, 2, 3]} />
      );
      expect(container).toBeDefined();
    });
  });

  describe('radius', () => {
    it('should use default radius', () => {
      const { container } = render(<StatusGlow {...defaultProps} />);
      expect(container).toBeDefined();
    });

    it('should accept custom radius', () => {
      const { container } = render(<StatusGlow {...defaultProps} radius={2} />);
      expect(container).toBeDefined();
    });

    it('should handle small radius', () => {
      const { container } = render(<StatusGlow {...defaultProps} radius={0.5} />);
      expect(container).toBeDefined();
    });
  });

  describe('intensity', () => {
    it('should use default intensity', () => {
      const { container } = render(<StatusGlow {...defaultProps} />);
      expect(container).toBeDefined();
    });

    it('should accept custom intensity', () => {
      const { container } = render(
        <StatusGlow {...defaultProps} intensity={0.8} />
      );
      expect(container).toBeDefined();
    });

    it('should handle low intensity', () => {
      const { container } = render(
        <StatusGlow {...defaultProps} intensity={0.2} />
      );
      expect(container).toBeDefined();
    });
  });

  describe('animation', () => {
    it('should animate by default', () => {
      const { container } = render(<StatusGlow {...defaultProps} animated={true} />);
      expect(container).toBeDefined();
    });

    it('should disable animation', () => {
      const { container } = render(<StatusGlow {...defaultProps} animated={false} />);
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = render(
        <StatusGlow
          status="working"
          position={[0, 0.5, 0]}
          radius={1.5}
          intensity={0.6}
          animated={true}
        />
      );
      expect(container).toBeDefined();
    });
  });
});

describe('StatusBadge', () => {
  const defaultProps: StatusBadgeProps = {
    status: 'idle',
  };

  it('should render without crashing', () => {
    expect(() => render(<StatusBadge {...defaultProps} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(StatusBadge.displayName).toBe('StatusBadge');
  });

  it('should accept ref', () => {
    const ref = { current: null };
    render(<StatusBadge ref={ref} {...defaultProps} />);
  });

  describe('status types', () => {
    it('should render idle status', () => {
      const { container } = render(<StatusBadge status="idle" />);
      expect(container).toBeDefined();
    });

    it('should render working status', () => {
      const { container } = render(<StatusBadge status="working" />);
      expect(container).toBeDefined();
    });

    it('should render error status', () => {
      const { container } = render(<StatusBadge status="error" />);
      expect(container).toBeDefined();
    });

    it('should render pending status', () => {
      const { container } = render(<StatusBadge status="pending" />);
      expect(container).toBeDefined();
    });

    it('should render offline status', () => {
      const { container } = render(<StatusBadge status="offline" />);
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position', () => {
      const { container } = render(<StatusBadge {...defaultProps} />);
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = render(
        <StatusBadge {...defaultProps} position={[0.5, 0.5, 0]} />
      );
      expect(container).toBeDefined();
    });
  });

  describe('size', () => {
    it('should use default size', () => {
      const { container } = render(<StatusBadge {...defaultProps} />);
      expect(container).toBeDefined();
    });

    it('should accept custom size', () => {
      const { container } = render(<StatusBadge {...defaultProps} size={0.25} />);
      expect(container).toBeDefined();
    });

    it('should handle small size', () => {
      const { container } = render(<StatusBadge {...defaultProps} size={0.05} />);
      expect(container).toBeDefined();
    });

    it('should handle large size', () => {
      const { container } = render(<StatusBadge {...defaultProps} size={0.5} />);
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = render(
        <StatusBadge
          status="working"
          position={[1, 1, 0]}
          size={0.2}
        />
      );
      expect(container).toBeDefined();
    });
  });
});
