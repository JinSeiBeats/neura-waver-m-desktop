import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Avatar, AVATAR_OPTIONS } from '../../components/atoms/Avatar';

describe('Avatar', () => {
  it('renders with image src', () => {
    render(<Avatar src="https://example.com/avatar.jpg" alt="Test Avatar" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    expect(img).toHaveAttribute('alt', 'Test Avatar');
  });

  it('renders default emoji when src is null', () => {
    const { container } = render(<Avatar src={null} />);
    expect(container).toHaveTextContent('😀');
  });

  it('renders emoji when src is an emoji option', () => {
    const { container } = render(<Avatar src="🎮" />);
    expect(container).toHaveTextContent('🎮');
  });

  it('applies xs size classes', () => {
    const { container } = render(<Avatar src={null} size="xs" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('w-6');
    expect(avatar).toHaveClass('h-6');
    expect(avatar).toHaveClass('text-xs');
  });

  it('applies sm size classes', () => {
    const { container } = render(<Avatar src={null} size="sm" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('w-8');
    expect(avatar).toHaveClass('h-8');
  });

  it('applies md size classes by default', () => {
    const { container } = render(<Avatar src={null} />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('w-10');
    expect(avatar).toHaveClass('h-10');
  });

  it('applies lg size classes', () => {
    const { container } = render(<Avatar src={null} size="lg" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('w-12');
    expect(avatar).toHaveClass('h-12');
  });

  it('applies xl size classes', () => {
    const { container } = render(<Avatar src={null} size="xl" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('w-16');
    expect(avatar).toHaveClass('h-16');
  });

  it('applies custom className', () => {
    const { container } = render(<Avatar src={null} className="custom-avatar" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('custom-avatar');
  });

  it('image avatar has rounded-full class', () => {
    const { container } = render(<Avatar src="https://example.com/avatar.jpg" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('rounded-full');
  });

  it('emoji avatar has gradient background', () => {
    const { container } = render(<Avatar src={null} />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('bg-gradient-to-r');
    expect(avatar).toHaveClass('from-pink-500');
    expect(avatar).toHaveClass('to-blue-500');
  });

  it('image avatar has shadow', () => {
    const { container } = render(<Avatar src="https://example.com/avatar.jpg" />);
    const avatar = container.firstChild;
    expect(avatar).toHaveClass('shadow-md');
  });

  it('exports AVATAR_OPTIONS constant', () => {
    expect(AVATAR_OPTIONS).toBeDefined();
    expect(Array.isArray(AVATAR_OPTIONS)).toBe(true);
    expect(AVATAR_OPTIONS.length).toBeGreaterThan(0);
    expect(AVATAR_OPTIONS).toContain('😀');
    expect(AVATAR_OPTIONS).toContain('🎮');
    expect(AVATAR_OPTIONS).toContain('🚀');
  });

  it('default alt text is "Avatar"', () => {
    render(<Avatar src="https://example.com/avatar.jpg" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('alt', 'Avatar');
  });
});
