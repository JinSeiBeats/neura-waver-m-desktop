import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../../atoms/Button';

describe('Fluent Button', () => {
  it('should render children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should apply primary appearance by default', () => {
    render(<Button>Primary</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-brand');
  });

  it('should apply secondary appearance', () => {
    render(<Button appearance="secondary">Secondary</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-neutral-background1');
  });

  it('should apply outline appearance', () => {
    render(<Button appearance="outline">Outline</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-transparent');
    expect(button).toHaveClass('border-brand');
  });

  it('should apply subtle appearance', () => {
    render(<Button appearance="subtle">Subtle</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-transparent');
  });

  it('should apply transparent appearance', () => {
    render(<Button appearance="transparent">Transparent</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-transparent');
  });

  it('should apply small size', () => {
    render(<Button size="small">Small</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-6');
  });

  it('should apply medium size by default', () => {
    render(<Button>Medium</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-8');
  });

  it('should apply large size', () => {
    render(<Button size="large">Large</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-10');
  });

  it('should apply rounded shape by default', () => {
    render(<Button>Rounded</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('rounded');
  });

  it('should apply circular shape', () => {
    render(<Button shape="circular">Circular</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('rounded-full');
  });

  it('should apply square shape', () => {
    render(<Button shape="square">Square</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('rounded-none');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('should be disabled when isLoading is true', () => {
    render(<Button isLoading>Loading</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('should show loading spinner when isLoading', () => {
    render(<Button isLoading>Loading</Button>);
    const spinner = screen.getByRole('button').querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should render icon when provided', () => {
    render(<Button icon={<span data-testid="icon">🔔</span>}>With Icon</Button>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('should render iconAfter when provided', () => {
    render(<Button iconAfter={<span data-testid="icon-after">→</span>}>Next</Button>);
    expect(screen.getByTestId('icon-after')).toBeInTheDocument();
  });

  it('should not render iconAfter when isLoading', () => {
    render(
      <Button isLoading iconAfter={<span data-testid="icon-after">→</span>}>
        Loading
      </Button>
    );
    expect(screen.queryByTestId('icon-after')).not.toBeInTheDocument();
  });

  it('should handle iconOnly mode', () => {
    render(
      <Button iconOnly icon={<span data-testid="icon">☰</span>}>
        Menu
      </Button>
    );
    // Text should not be visible in iconOnly mode
    expect(screen.queryByText('Menu')).not.toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('should call onClick handler', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(
      <Button onClick={handleClick} disabled>
        Disabled
      </Button>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('should apply custom className', () => {
    render(<Button className="custom-class">Custom</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('should forward ref', () => {
    const ref = { current: null } as React.RefObject<HTMLButtonElement>;
    render(<Button ref={ref}>With Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('should have displayName', () => {
    expect(Button.displayName).toBe('FluentButton');
  });
});
