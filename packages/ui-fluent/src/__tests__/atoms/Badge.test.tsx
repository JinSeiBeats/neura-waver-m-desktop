import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../../atoms/Badge';

describe('Fluent Badge', () => {
  it('should render children', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(<Badge className="custom-class">Badge</Badge>);
    const badge = screen.getByText('Badge');
    expect(badge).toHaveClass('custom-class');
  });

  it('should apply default appearance', () => {
    render(<Badge>Default</Badge>);
    const badge = screen.getByText('Default');
    expect(badge).toBeInTheDocument();
  });

  it('should render with different appearance variants', () => {
    const { rerender } = render(<Badge appearance="filled">Filled</Badge>);
    expect(screen.getByText('Filled')).toBeInTheDocument();

    rerender(<Badge appearance="outline">Outline</Badge>);
    expect(screen.getByText('Outline')).toBeInTheDocument();

    rerender(<Badge appearance="tint">Tint</Badge>);
    expect(screen.getByText('Tint')).toBeInTheDocument();

    rerender(<Badge appearance="ghost">Ghost</Badge>);
    expect(screen.getByText('Ghost')).toBeInTheDocument();
  });

  it('should render with different sizes', () => {
    const { rerender } = render(<Badge size="small">Small</Badge>);
    expect(screen.getByText('Small')).toBeInTheDocument();

    rerender(<Badge size="medium">Medium</Badge>);
    expect(screen.getByText('Medium')).toBeInTheDocument();

    rerender(<Badge size="large">Large</Badge>);
    expect(screen.getByText('Large')).toBeInTheDocument();
  });

  it('should render with different colors', () => {
    const { rerender } = render(<Badge color="brand">Brand</Badge>);
    expect(screen.getByText('Brand')).toBeInTheDocument();

    rerender(<Badge color="danger">Danger</Badge>);
    expect(screen.getByText('Danger')).toBeInTheDocument();

    rerender(<Badge color="success">Success</Badge>);
    expect(screen.getByText('Success')).toBeInTheDocument();

    rerender(<Badge color="warning">Warning</Badge>);
    expect(screen.getByText('Warning')).toBeInTheDocument();
  });
});
