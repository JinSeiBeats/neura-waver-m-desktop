/**
 * StatCard Component Tests
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../../molecules/StatCard';

describe('StatCard', () => {
  it('renders title and value', () => {
    render(<StatCard title="Total Tasks" value={42} />);
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders subtitle', () => {
    render(
      <StatCard title="Tasks" value={100} subtitle="Last 24 hours" />
    );
    expect(screen.getByText('Last 24 hours')).toBeInTheDocument();
  });

  it('renders icon', () => {
    render(
      <StatCard
        title="Tasks"
        value={50}
        icon={<span data-testid="stat-icon">📊</span>}
      />
    );
    expect(screen.getByTestId('stat-icon')).toBeInTheDocument();
  });

  it('renders positive trend', () => {
    render(
      <StatCard
        title="Growth"
        value="25%"
        trend={{ value: 12, isPositive: true }}
      />
    );
    expect(screen.getByText('12%')).toBeInTheDocument();
    expect(screen.getByText('↑')).toBeInTheDocument();
  });

  it('renders negative trend', () => {
    render(
      <StatCard
        title="Errors"
        value={5}
        trend={{ value: 8, isPositive: false }}
      />
    );
    expect(screen.getByText('8%')).toBeInTheDocument();
    expect(screen.getByText('↓')).toBeInTheDocument();
  });

  it('renders different gradient variants', () => {
    const gradients = ['purple', 'pink', 'blue', 'green', 'orange', 'primary'] as const;

    gradients.forEach(gradient => {
      const { unmount } = render(
        <StatCard title={gradient} value={100} gradient={gradient} />
      );
      // Each gradient should have a from- class
      const card = screen.getByText(gradient).closest('div');
      expect(card).toBeInTheDocument();
      unmount();
    });
  });

  it('shows loading state', () => {
    render(<StatCard title="Loading" value={0} loading />);
    // Should show skeleton instead of value
    const skeleton = document.querySelector('.animate-pulse');
    expect(skeleton).toBeInTheDocument();
  });

  it('renders string values', () => {
    render(<StatCard title="Status" value="Active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('renders large numbers', () => {
    render(<StatCard title="Users" value={1000000} />);
    expect(screen.getByText('1000000')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <StatCard title="Custom" value={10} className="custom-stat-card" />
    );
    const card = screen.getByText('Custom').closest('div[class*="rounded"]');
    expect(card).toHaveClass('custom-stat-card');
  });

  it('renders without icon', () => {
    render(<StatCard title="No Icon" value={99} />);
    expect(screen.getByText('No Icon')).toBeInTheDocument();
    expect(screen.getByText('99')).toBeInTheDocument();
  });

  it('renders without trend', () => {
    render(<StatCard title="Static" value={50} />);
    expect(screen.getByText('Static')).toBeInTheDocument();
    expect(screen.queryByText('↑')).not.toBeInTheDocument();
    expect(screen.queryByText('↓')).not.toBeInTheDocument();
  });

  it('applies backdrop blur for glassmorphism effect', () => {
    render(<StatCard title="Glass" value={1} />);
    const card = screen.getByText('Glass').closest('div[class*="backdrop-blur"]');
    expect(card).toHaveClass('backdrop-blur-xl');
  });
});
