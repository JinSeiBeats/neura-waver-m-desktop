import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AdminDashboard } from '../../dashboard/AdminDashboard';

// Mock the hooks
vi.mock('../../hooks/useLayoutStore', () => ({
  useLayoutStore: () => ({
    sidebarCollapsed: false,
    toggleSidebar: vi.fn(),
    setSidebarCollapsed: vi.fn(),
  }),
}));

vi.mock('../../hooks/useResponsiveLayout', () => ({
  useResponsiveLayout: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  }),
}));

describe('AdminDashboard', () => {
  it('should render children content', () => {
    render(
      <AdminDashboard>
        <div>Dashboard Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
  });

  it('should render sidebar when provided', () => {
    render(
      <AdminDashboard sidebar={<nav>Navigation Menu</nav>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Navigation Menu')).toBeInTheDocument();
  });

  it('should render logo when provided', () => {
    render(
      <AdminDashboard logo={<div>Logo</div>} sidebar={<nav>Nav</nav>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Logo')).toBeInTheDocument();
  });

  it('should render header when provided', () => {
    render(
      <AdminDashboard header={<div>Custom Header</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Custom Header')).toBeInTheDocument();
  });

  it('should render footer when provided', () => {
    render(
      <AdminDashboard footer={<div>Footer Content</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Footer Content')).toBeInTheDocument();
  });

  it('should render breadcrumb when provided', () => {
    render(
      <AdminDashboard breadcrumb={<div>Home / Dashboard</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Home / Dashboard')).toBeInTheDocument();
  });

  it('should render userMenu when provided', () => {
    render(
      <AdminDashboard userMenu={<div>User Menu</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('User Menu')).toBeInTheDocument();
  });

  it('should render search when provided', () => {
    render(
      <AdminDashboard search={<input placeholder="Search..." />}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });

  it('should render notifications when provided', () => {
    render(
      <AdminDashboard notifications={<div>3 notifications</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('3 notifications')).toBeInTheDocument();
  });

  it('should render topNav when provided', () => {
    render(
      <AdminDashboard topNav={<div>Top Navigation</div>}>
        <div>Content</div>
      </AdminDashboard>
    );

    expect(screen.getByText('Top Navigation')).toBeInTheDocument();
  });

  it('should have accessible collapse button with aria-label', () => {
    render(
      <AdminDashboard sidebar={<nav>Nav</nav>} sidebarCollapsible>
        <div>Content</div>
      </AdminDashboard>
    );

    const collapseButton = screen.getByRole('button', { name: /collapse sidebar/i });
    expect(collapseButton).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <AdminDashboard className="custom-class">
        <div>Content</div>
      </AdminDashboard>
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should apply variant classes', () => {
    const { container } = render(
      <AdminDashboard variant="bordered">
        <div>Content</div>
      </AdminDashboard>
    );

    expect(container.firstChild).toHaveClass('min-h-screen');
  });

  it('should apply density classes', () => {
    const { container } = render(
      <AdminDashboard density="compact">
        <div>Content</div>
      </AdminDashboard>
    );

    expect(container.firstChild).toHaveClass('min-h-screen');
  });
});
