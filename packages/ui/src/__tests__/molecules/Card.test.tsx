/**
 * Card Component Tests
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../../molecules/Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('renders different variants', () => {
    const { rerender } = render(<Card variant="default">Default</Card>);
    expect(screen.getByText('Default')).toHaveClass('bg-card');

    rerender(<Card variant="elevated">Elevated</Card>);
    expect(screen.getByText('Elevated')).toHaveClass('shadow-lg');

    rerender(<Card variant="outline">Outline</Card>);
    expect(screen.getByText('Outline')).toHaveClass('bg-transparent');

    rerender(<Card variant="ghost">Ghost</Card>);
    expect(screen.getByText('Ghost')).toHaveClass('border-transparent');

    rerender(<Card variant="gradient">Gradient</Card>);
    expect(screen.getByText('Gradient')).toHaveClass('bg-gradient-to-br');
  });

  it('renders different padding sizes', () => {
    const { rerender } = render(<Card padding="none">No Padding</Card>);
    const card1 = screen.getByText('No Padding');
    expect(card1).not.toHaveClass('p-3', 'p-4', 'p-6');

    rerender(<Card padding="sm">Small</Card>);
    expect(screen.getByText('Small')).toHaveClass('p-3');

    rerender(<Card padding="md">Medium</Card>);
    expect(screen.getByText('Medium')).toHaveClass('p-4');

    rerender(<Card padding="lg">Large</Card>);
    expect(screen.getByText('Large')).toHaveClass('p-6');
  });

  it('is interactive when interactive prop is true', () => {
    render(<Card interactive>Interactive</Card>);
    expect(screen.getByText('Interactive')).toHaveClass('cursor-pointer');
  });

  it('handles click events on interactive cards', () => {
    const handleClick = vi.fn();
    render(
      <Card interactive onClick={handleClick}>
        Clickable
      </Card>
    );

    fireEvent.click(screen.getByText('Clickable'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    render(<Card className="custom-card">Custom</Card>);
    expect(screen.getByText('Custom')).toHaveClass('custom-card');
  });
});

describe('CardHeader', () => {
  it('renders children', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('applies correct spacing', () => {
    render(<CardHeader>Header</CardHeader>);
    expect(screen.getByText('Header')).toHaveClass('pb-3');
  });
});

describe('CardTitle', () => {
  it('renders as h3', () => {
    render(<CardTitle>Title</CardTitle>);
    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toHaveTextContent('Title');
  });

  it('applies styling', () => {
    render(<CardTitle>Styled Title</CardTitle>);
    expect(screen.getByText('Styled Title')).toHaveClass('font-semibold');
  });
});

describe('CardDescription', () => {
  it('renders description text', () => {
    render(<CardDescription>Description</CardDescription>);
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('applies muted styling', () => {
    render(<CardDescription>Muted</CardDescription>);
    expect(screen.getByText('Muted')).toHaveClass('text-muted-foreground');
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Content</CardContent>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('CardFooter', () => {
  it('renders children', () => {
    render(<CardFooter>Footer</CardFooter>);
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('applies flex layout', () => {
    render(<CardFooter>Flex Footer</CardFooter>);
    expect(screen.getByText('Flex Footer')).toHaveClass('flex', 'items-center');
  });
});

describe('Card composition', () => {
  it('renders complete card structure', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
          <CardDescription>Test description</CardDescription>
        </CardHeader>
        <CardContent>Main content</CardContent>
        <CardFooter>Footer content</CardFooter>
      </Card>
    );

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Test Card');
    expect(screen.getByText('Test description')).toBeInTheDocument();
    expect(screen.getByText('Main content')).toBeInTheDocument();
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });
});
