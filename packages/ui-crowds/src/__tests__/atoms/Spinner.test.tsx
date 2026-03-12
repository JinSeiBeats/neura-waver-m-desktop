import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Spinner } from '../../components/atoms/Spinner';

describe('Spinner', () => {
  it('renders correctly', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies small size styles', () => {
    const { container } = render(<Spinner size="sm" />);
    expect(container.firstChild).toHaveClass('w-4');
    expect(container.firstChild).toHaveClass('h-4');
    expect(container.firstChild).toHaveClass('border-2');
  });

  it('applies medium size styles by default', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass('w-8');
    expect(container.firstChild).toHaveClass('h-8');
  });

  it('applies large size styles', () => {
    const { container } = render(<Spinner size="lg" />);
    expect(container.firstChild).toHaveClass('w-12');
    expect(container.firstChild).toHaveClass('h-12');
    expect(container.firstChild).toHaveClass('border-4');
  });

  it('has animation class', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass('animate-spin');
  });

  it('has rounded full class', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass('rounded-full');
  });

  it('has primary border color', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass('border-primary');
  });

  it('has transparent top border', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass('border-t-transparent');
  });

  it('applies custom className', () => {
    const { container } = render(<Spinner className="custom-spinner" />);
    expect(container.firstChild).toHaveClass('custom-spinner');
  });
});
