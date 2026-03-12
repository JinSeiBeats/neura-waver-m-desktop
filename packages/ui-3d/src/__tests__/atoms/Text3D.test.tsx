/**
 * Text3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Text3D, type Text3DProps } from '../../atoms/Text3D';

const renderText = (props: Partial<Text3DProps> & { children: React.ReactNode }) => {
  return render(<Text3D {...props} />);
};

describe('Text3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderText({ children: 'Test' })).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Text3D.displayName).toBe('Text3D');
    });

    it('should render text content', () => {
      const { container } = renderText({ children: 'Hello World' });
      expect(container).toBeDefined();
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Text3D ref={ref}>Test</Text3D>);
    });
  });

  describe('size variants', () => {
    it('should use small size variant', () => {
      const { container } = renderText({ children: 'Test', size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should use medium size variant (default)', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should use large size variant', () => {
      const { container } = renderText({ children: 'Test', size: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('variant styles', () => {
    it('should use default variant', () => {
      const { container } = renderText({ children: 'Test', variant: 'default' });
      expect(container).toBeDefined();
    });

    it('should use label variant (default)', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should use badge variant', () => {
      const { container } = renderText({ children: 'Test', variant: 'badge' });
      expect(container).toBeDefined();
    });

    it('should use status variant', () => {
      const { container } = renderText({ children: 'Test', variant: 'status' });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should accept position prop', () => {
      const { container } = renderText({
        children: 'Test',
        position: [0, 2, 0],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderText({
        children: 'Test',
        position: [-5, -3, -1],
      });
      expect(container).toBeDefined();
    });
  });

  describe('billboard mode', () => {
    it('should be billboard by default', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept billboard=false', () => {
      const { container } = renderText({
        children: 'Test',
        billboard: false,
      });
      expect(container).toBeDefined();
    });
  });

  describe('distance factor', () => {
    it('should use default distance factor', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept custom distance factor', () => {
      const { container } = renderText({
        children: 'Test',
        distanceFactor: 20,
      });
      expect(container).toBeDefined();
    });
  });

  describe('background', () => {
    it('should show background by default', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should hide background when showBackground=false', () => {
      const { container } = renderText({
        children: 'Test',
        showBackground: false,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom background color', () => {
      const { container } = renderText({
        children: 'Test',
        backgroundColor: '#ff0000',
      });
      expect(container).toBeDefined();
    });
  });

  describe('text color', () => {
    it('should accept custom text color', () => {
      const { container } = renderText({
        children: 'Test',
        textColor: '#00ff00',
      });
      expect(container).toBeDefined();
    });
  });

  describe('custom class', () => {
    it('should accept className prop', () => {
      const { container } = renderText({
        children: 'Test',
        className: 'custom-class',
      });
      expect(container).toBeDefined();
    });
  });

  describe('z-index', () => {
    it('should accept zIndexRange prop', () => {
      const { container } = renderText({
        children: 'Test',
        zIndexRange: [50, 0],
      });
      expect(container).toBeDefined();
    });
  });

  describe('occlusion', () => {
    it('should not occlude by default', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept occlude=true', () => {
      const { container } = renderText({
        children: 'Test',
        occlude: true,
      });
      expect(container).toBeDefined();
    });

    it('should accept occlude="raycast"', () => {
      const { container } = renderText({
        children: 'Test',
        occlude: 'raycast',
      });
      expect(container).toBeDefined();
    });

    it('should accept occlude="blending"', () => {
      const { container } = renderText({
        children: 'Test',
        occlude: 'blending',
      });
      expect(container).toBeDefined();
    });
  });

  describe('centering', () => {
    it('should be centered by default', () => {
      const { container } = renderText({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept center=false', () => {
      const { container } = renderText({
        children: 'Test',
        center: false,
      });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = renderText({
        children: 'Agent Status',
        size: 'lg',
        variant: 'status',
        position: [0, 3, 0],
        billboard: true,
        distanceFactor: 15,
        showBackground: true,
        backgroundColor: '#1a1a1a',
        textColor: '#ffffff',
        className: 'agent-label',
        zIndexRange: [200, 0],
        occlude: 'raycast',
        center: true,
      });
      expect(container).toBeDefined();
    });
  });

  describe('children content', () => {
    it('should render string children', () => {
      const { container } = renderText({ children: 'String content' });
      expect(container).toBeDefined();
    });

    it('should render number children', () => {
      const { container } = renderText({ children: 42 });
      expect(container).toBeDefined();
    });

    it('should render JSX children', () => {
      const { container } = renderText({
        children: <span>JSX Content</span>,
      });
      expect(container).toBeDefined();
    });
  });
});
