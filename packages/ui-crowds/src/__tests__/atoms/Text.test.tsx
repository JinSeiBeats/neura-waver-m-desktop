import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Text } from '../../components/atoms/Text';

describe('Text', () => {
  it('renders children correctly', () => {
    render(<Text>Hello World</Text>);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('renders as p element by default for body variant', () => {
    const { container } = render(<Text variant="body">Body text</Text>);
    expect(container.querySelector('p')).toBeInTheDocument();
  });

  it('renders as h1 for h1 variant', () => {
    const { container } = render(<Text variant="h1">Heading 1</Text>);
    expect(container.querySelector('h1')).toBeInTheDocument();
    expect(container.querySelector('h1')).toHaveClass('text-3xl');
  });

  it('renders as h2 for h2 variant', () => {
    const { container } = render(<Text variant="h2">Heading 2</Text>);
    expect(container.querySelector('h2')).toBeInTheDocument();
    expect(container.querySelector('h2')).toHaveClass('text-2xl');
  });

  it('renders as h3 for h3 variant', () => {
    const { container } = render(<Text variant="h3">Heading 3</Text>);
    expect(container.querySelector('h3')).toBeInTheDocument();
    expect(container.querySelector('h3')).toHaveClass('text-xl');
  });

  it('applies caption variant styles', () => {
    const { container } = render(<Text variant="caption">Caption</Text>);
    expect(container.querySelector('p')).toHaveClass('text-sm');
  });

  it('applies font weight normal', () => {
    const { container } = render(<Text weight="normal">Normal</Text>);
    expect(container.firstChild).toHaveClass('font-normal');
  });

  it('applies font weight medium', () => {
    const { container } = render(<Text weight="medium">Medium</Text>);
    expect(container.firstChild).toHaveClass('font-medium');
  });

  it('applies font weight bold', () => {
    const { container } = render(<Text weight="bold">Bold</Text>);
    expect(container.firstChild).toHaveClass('font-bold');
  });

  it('applies gradient styling', () => {
    const { container } = render(<Text gradient>Gradient</Text>);
    expect(container.firstChild).toHaveClass('bg-gradient-to-r');
    expect(container.firstChild).toHaveClass('from-pink-500');
    expect(container.firstChild).toHaveClass('to-blue-500');
    expect(container.firstChild).toHaveClass('bg-clip-text');
    expect(container.firstChild).toHaveClass('text-transparent');
  });

  it('applies dark mode styling', () => {
    const { container } = render(<Text darkMode>Dark</Text>);
    expect(container.firstChild).toHaveClass('text-gray-100');
  });

  it('applies light mode styling by default', () => {
    const { container } = render(<Text>Light</Text>);
    expect(container.firstChild).toHaveClass('text-gray-900');
  });

  it('allows custom element via as prop', () => {
    const { container } = render(<Text as="span">Span</Text>);
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Text className="custom-text">Custom</Text>);
    expect(container.firstChild).toHaveClass('custom-text');
  });

  it('applies custom style', () => {
    render(<Text style={{ color: 'red' }}>Styled</Text>);
    const element = screen.getByText('Styled');
    expect(element).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });

  it('gradient takes precedence over darkMode', () => {
    const { container } = render(<Text gradient darkMode>Both</Text>);
    expect(container.firstChild).toHaveClass('bg-gradient-to-r');
    expect(container.firstChild).not.toHaveClass('text-gray-100');
  });
});
