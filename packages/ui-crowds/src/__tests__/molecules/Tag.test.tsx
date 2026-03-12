import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Tag } from '../../components/molecules/Tag';

describe('Tag', () => {
  it('renders text content', () => {
    render(<Tag text="Test Tag" />);
    expect(screen.getByText('Test Tag')).toBeInTheDocument();
  });

  it('renders without icon by default', () => {
    const { container } = render(<Tag text="No Icon" />);
    // Should not have icon element if none provided
    const icons = container.querySelectorAll('[data-testid="icon"]');
    expect(icons.length).toBe(0);
  });

  it('renders with icon when provided', () => {
    const MockIcon = () => <span data-testid="mock-icon">🔥</span>;
    render(<Tag text="With Icon" icon={<MockIcon />} />);
    expect(screen.getByTestId('mock-icon')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Tag text="Custom" className="custom-tag" />);
    const tag = container.firstChild;
    expect(tag).toHaveClass('custom-tag');
  });

  it('applies custom style', () => {
    const { container } = render(
      <Tag text="Styled" style={{ marginLeft: '20px' }} />
    );
    const tag = container.firstChild;
    expect(tag).toHaveStyle({ marginLeft: '20px' });
  });

  it('applies textClassName to text element', () => {
    render(<Tag text="Text Class" textClassName="custom-text" />);
    const textElement = screen.getByText('Text Class');
    // Check parent has the class (Label wraps text)
    expect(textElement).toHaveClass('custom-text');
  });

  it('applies textStyle to text element', () => {
    render(<Tag text="Text Style" textStyle={{ color: 'blue' }} />);
    const textElement = screen.getByText('Text Style');
    expect(textElement).toHaveStyle({ color: 'rgb(0, 0, 255)' });
  });

  it('has display flex by default', () => {
    const { container } = render(<Tag text="Flex" />);
    const tag = container.firstChild;
    expect(tag).toHaveStyle({ display: 'flex' });
  });

  it('has fit-content width', () => {
    const { container } = render(<Tag text="Fit" />);
    const tag = container.firstChild;
    expect(tag).toHaveStyle({ width: 'fit-content' });
  });
});
