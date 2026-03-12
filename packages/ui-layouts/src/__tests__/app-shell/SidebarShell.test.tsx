import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SidebarShell } from '../../app-shell/SidebarShell';

// Mock the hooks
vi.mock('../../hooks/useLayoutStore', () => ({
  useLayoutStore: () => ({
    navCollapsed: false,
    toggleNav: vi.fn(),
    setNavCollapsed: vi.fn(),
  }),
}));

vi.mock('../../hooks/useResponsiveLayout', () => ({
  useResponsiveLayout: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  }),
}));

describe('SidebarShell', () => {
  it('should render children content', () => {
    render(
      <SidebarShell>
        <div>Main Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('Main Content')).toBeInTheDocument();
  });

  it('should render navigation when provided', () => {
    render(
      <SidebarShell navigation={<div>Sidebar Navigation</div>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('Sidebar Navigation')).toBeInTheDocument();
  });

  it('should render header when provided', () => {
    render(
      <SidebarShell header={<header>App Header</header>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('App Header')).toBeInTheDocument();
  });

  it('should render footer when provided', () => {
    render(
      <SidebarShell footer={<footer>App Footer</footer>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('App Footer')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <SidebarShell className="custom-shell">
        <div>Content</div>
      </SidebarShell>
    );

    expect(container.firstChild).toHaveClass('custom-shell');
  });

  it('should render logo when provided', () => {
    render(
      <SidebarShell logo={<span>My Logo</span>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('My Logo')).toBeInTheDocument();
  });

  it('should render sidebar footer when provided', () => {
    render(
      <SidebarShell sidebarFooter={<div>Sidebar Footer Content</div>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByText('Sidebar Footer Content')).toBeInTheDocument();
  });

  it('should render header actions when provided', () => {
    render(
      <SidebarShell headerActions={<button>Action</button>}>
        <div>Content</div>
      </SidebarShell>
    );

    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});
