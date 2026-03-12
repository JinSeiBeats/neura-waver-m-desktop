import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Checkbox } from '../../components/atoms/Checkbox';

describe('Checkbox', () => {
  it('renders unchecked by default', () => {
    render(<Checkbox checked={false} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
  });

  it('renders checked when checked prop is true', () => {
    render(<Checkbox checked={true} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();
  });

  it('calls onChange when clicked', () => {
    const handleChange = vi.fn();
    render(<Checkbox checked={false} onChange={handleChange} />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it('calls onCheckedChange when clicked (shadcn compatibility)', () => {
    const handleCheckedChange = vi.fn();
    render(<Checkbox checked={false} onCheckedChange={handleCheckedChange} />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleCheckedChange).toHaveBeenCalledWith(true);
  });

  it('prefers onChange over onCheckedChange', () => {
    const handleChange = vi.fn();
    const handleCheckedChange = vi.fn();
    render(
      <Checkbox
        checked={false}
        onChange={handleChange}
        onCheckedChange={handleCheckedChange}
      />
    );
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).toHaveBeenCalledWith(true);
    expect(handleCheckedChange).not.toHaveBeenCalled();
  });

  it('applies custom id', () => {
    render(<Checkbox checked={false} id="custom-checkbox" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('id', 'custom-checkbox');
  });

  it('displays checkmark when checked', () => {
    const { container } = render(<Checkbox checked={true} />);
    // Should have a span element for the checkmark
    const spans = container.querySelectorAll('span');
    expect(spans.length).toBeGreaterThan(1); // Parent span + checkmark span
  });

  it('does not display checkmark when unchecked', () => {
    const { container } = render(<Checkbox checked={false} />);
    // Should only have the parent span, no checkmark
    const checkmarkSpan = container.querySelector('.position-absolute');
    expect(checkmarkSpan).not.toBeInTheDocument();
  });

  it('accepts custom style prop', () => {
    // The Checkbox component merges custom styles, so we verify the prop is accepted
    const { container } = render(<Checkbox checked={false} style={{ marginTop: 10 }} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
    // Custom marginTop should be applied
    expect(checkbox).toHaveStyle({ marginTop: '10px' });
  });

  it('is a valid checkbox input type', () => {
    render(<Checkbox checked={false} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('type', 'checkbox');
  });
});
