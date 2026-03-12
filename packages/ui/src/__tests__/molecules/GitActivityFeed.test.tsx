/**
 * GitActivityFeed Component Tests
 *
 * Tests for the git activity feed molecule component
 */
import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GitActivityFeed, type GitCommitActivity } from '../../molecules/GitActivityFeed';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  GitBranch: () => <span data-testid="git-branch-icon">GitBranch</span>,
  GitCommit: () => <span data-testid="git-commit-icon">GitCommit</span>,
  Check: () => <span data-testid="check-icon">Check</span>,
  AlertCircle: () => <span data-testid="alert-circle-icon">AlertCircle</span>,
  Flag: () => <span data-testid="flag-icon">Flag</span>,
  CheckCircle2: () => <span data-testid="check-circle-icon">CheckCircle2</span>,
  ChevronDown: () => <span data-testid="chevron-down-icon">ChevronDown</span>,
  ChevronUp: () => <span data-testid="chevron-up-icon">ChevronUp</span>,
}));

describe('GitActivityFeed', () => {
  const createMockCommit = (overrides: Partial<GitCommitActivity> = {}): GitCommitActivity => ({
    sha: 'abc123def456789',
    shortSha: 'abc123d',
    message: 'feat: add new feature',
    author: 'John Doe',
    timestamp: new Date('2026-01-10T12:00:00Z'),
    branch: 'main',
    filesChanged: 3,
    insertions: 50,
    deletions: 10,
    ...overrides,
  });

  const defaultProps = {
    commits: [createMockCommit()],
    staged: [],
    modified: [],
    branch: 'main',
  };

  describe('Basic Rendering', () => {
    it('should render with branch name', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('main')).toBeInTheDocument();
    });

    it('should render git activity header', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should render git branch icon', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByTestId('git-branch-icon')).toBeInTheDocument();
    });

    it('should render empty state when no commits', () => {
      render(<GitActivityFeed {...defaultProps} commits={[]} />);
      expect(screen.getByText('No recent commits')).toBeInTheDocument();
    });
  });

  describe('Commit Display', () => {
    it('should render commit short SHA', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('abc123d')).toBeInTheDocument();
    });

    it('should render commit message', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('feat: add new feature')).toBeInTheDocument();
    });

    it('should render commit author', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should render insertions and deletions', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('+50')).toBeInTheDocument();
      expect(screen.getByText('-10')).toBeInTheDocument();
    });

    it('should render multiple commits', () => {
      const commits = [
        createMockCommit({ sha: 'abc1', shortSha: 'abc1', message: 'First commit' }),
        createMockCommit({ sha: 'abc2', shortSha: 'abc2', message: 'Second commit' }),
        createMockCommit({ sha: 'abc3', shortSha: 'abc3', message: 'Third commit' }),
      ];
      render(<GitActivityFeed {...defaultProps} commits={commits} />);

      expect(screen.getByText('First commit')).toBeInTheDocument();
      expect(screen.getByText('Second commit')).toBeInTheDocument();
      expect(screen.getByText('Third commit')).toBeInTheDocument();
    });
  });

  describe('Commit Types', () => {
    it('should render regular commit with git commit icon', () => {
      const commit = createMockCommit({ type: 'regular' });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByTestId('git-commit-icon')).toBeInTheDocument();
    });

    it('should render milestone commit badge', () => {
      const commit = createMockCommit({ type: 'milestone' });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      // Milestone commits have a Flag icon and badge
      expect(screen.getByTestId('flag-icon')).toBeInTheDocument();
    });

    it('should render complete commit badge', () => {
      const commit = createMockCommit({ type: 'complete' });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByTestId('check-circle-icon')).toBeInTheDocument();
    });

    it('should render iteration number for Ralph commits', () => {
      const commit = createMockCommit({ iteration: 5 });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByText('iter-5')).toBeInTheDocument();
    });
  });

  describe('Working Directory Status', () => {
    it('should render staged files count', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          staged={['file1.ts', 'file2.ts']}
        />
      );
      expect(screen.getByText('2 staged')).toBeInTheDocument();
    });

    it('should render modified files count', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          modified={['file3.ts']}
        />
      );
      expect(screen.getByText('1 modified')).toBeInTheDocument();
    });

    it('should render both staged and modified counts', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          staged={['file1.ts', 'file2.ts']}
          modified={['file3.ts', 'file4.ts', 'file5.ts']}
        />
      );
      expect(screen.getByText('2 staged')).toBeInTheDocument();
      expect(screen.getByText('3 modified')).toBeInTheDocument();
    });

    it('should display staged files section', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          staged={['src/feature.ts', 'src/utils.ts']}
        />
      );
      expect(screen.getByText('Staged Changes')).toBeInTheDocument();
    });

    it('should show truncated file names for staged files', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          staged={['src/path/to/feature.ts']}
        />
      );
      expect(screen.getByText('feature.ts')).toBeInTheDocument();
    });

    it('should show +N more for many staged files', () => {
      const staged = [
        'file1.ts', 'file2.ts', 'file3.ts', 'file4.ts', 'file5.ts',
        'file6.ts', 'file7.ts'
      ];
      render(<GitActivityFeed {...defaultProps} staged={staged} />);
      expect(screen.getByText('+2 more')).toBeInTheDocument();
    });
  });

  describe('Commit Interaction', () => {
    it('should call onCommitClick when commit is clicked', () => {
      const onCommitClick = vi.fn();
      const commit = createMockCommit();

      render(
        <GitActivityFeed
          {...defaultProps}
          commits={[commit]}
          onCommitClick={onCommitClick}
        />
      );

      fireEvent.click(screen.getByText('feat: add new feature'));
      expect(onCommitClick).toHaveBeenCalledWith(commit);
    });

    it('should make commits interactive with role button when clickable', () => {
      const onCommitClick = vi.fn();
      render(
        <GitActivityFeed
          {...defaultProps}
          onCommitClick={onCommitClick}
        />
      );

      const commitElement = screen.getByRole('button');
      expect(commitElement).toBeInTheDocument();
    });

    it('should support keyboard navigation when clickable', () => {
      const onCommitClick = vi.fn();
      const commit = createMockCommit();

      render(
        <GitActivityFeed
          {...defaultProps}
          commits={[commit]}
          onCommitClick={onCommitClick}
        />
      );

      const commitElement = screen.getByRole('button');
      fireEvent.keyDown(commitElement, { key: 'Enter' });
      expect(onCommitClick).toHaveBeenCalled();
    });

    it('should not have role button when not clickable', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('Show More/Less', () => {
    it('should show "Show more" button when commits exceed maxVisible', () => {
      const commits = Array.from({ length: 15 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={10} />);
      expect(screen.getByText(/Show 5 more commits/)).toBeInTheDocument();
    });

    it('should not show button when commits within maxVisible', () => {
      const commits = Array.from({ length: 5 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={10} />);
      expect(screen.queryByText(/Show .* more commits/)).not.toBeInTheDocument();
    });

    it('should expand to show all commits when clicked', () => {
      const commits = Array.from({ length: 15 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={10} />);

      // Initially only 10 visible
      expect(screen.queryByText('Commit 14')).not.toBeInTheDocument();

      // Click to expand
      fireEvent.click(screen.getByText(/Show 5 more commits/));

      // Now should see last commit
      expect(screen.getByText('Commit 14')).toBeInTheDocument();
    });

    it('should collapse when "Show less" is clicked', () => {
      const commits = Array.from({ length: 15 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={10} />);

      // Expand
      fireEvent.click(screen.getByText(/Show 5 more commits/));
      expect(screen.getByText('Commit 14')).toBeInTheDocument();

      // Collapse
      fireEvent.click(screen.getByText('Show less'));
      expect(screen.queryByText('Commit 14')).not.toBeInTheDocument();
    });

    it('should have aria-expanded attribute', () => {
      const commits = Array.from({ length: 15 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={10} />);

      const button = screen.getByRole('button', { name: /Show 5 more commits/ });
      expect(button).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(button);
      const collapseButton = screen.getByRole('button', { name: /Show less/ });
      expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Time Formatting', () => {
    it('should show "just now" for recent commits', () => {
      const commit = createMockCommit({ timestamp: new Date() });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByText('just now')).toBeInTheDocument();
    });

    it('should show minutes ago for commits within hour', () => {
      const commit = createMockCommit({
        timestamp: new Date(Date.now() - 5 * 60 * 1000)
      });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByText('5m ago')).toBeInTheDocument();
    });

    it('should show hours ago for commits within day', () => {
      const commit = createMockCommit({
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000)
      });
      render(<GitActivityFeed {...defaultProps} commits={[commit]} />);
      expect(screen.getByText('3h ago')).toBeInTheDocument();
    });
  });

  describe('Variants', () => {
    it('should accept default variant', () => {
      render(<GitActivityFeed {...defaultProps} variant="default" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should accept compact variant', () => {
      render(<GitActivityFeed {...defaultProps} variant="compact" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should accept minimal variant', () => {
      render(<GitActivityFeed {...defaultProps} variant="minimal" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('should accept sm size', () => {
      render(<GitActivityFeed {...defaultProps} size="sm" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should accept md size', () => {
      render(<GitActivityFeed {...defaultProps} size="md" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should accept lg size', () => {
      render(<GitActivityFeed {...defaultProps} size="lg" />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(<GitActivityFeed {...defaultProps} />);
      expect(screen.getByText('Git Activity')).toBeInTheDocument();
    });

    it('should have descriptive title for file paths', () => {
      render(
        <GitActivityFeed
          {...defaultProps}
          staged={['src/path/to/feature.ts']}
        />
      );
      const fileElement = screen.getByText('feature.ts');
      expect(fileElement).toHaveAttribute('title', 'src/path/to/feature.ts');
    });
  });

  describe('Custom Props', () => {
    it('should accept custom className', () => {
      const { container } = render(
        <GitActivityFeed {...defaultProps} className="custom-class" />
      );
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<GitActivityFeed {...defaultProps} ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });

    it('should respect custom maxVisible', () => {
      const commits = Array.from({ length: 10 }, (_, i) =>
        createMockCommit({ sha: `sha${i}`, shortSha: `sha${i}`, message: `Commit ${i}` })
      );
      render(<GitActivityFeed {...defaultProps} commits={commits} maxVisible={3} />);
      expect(screen.getByText(/Show 7 more commits/)).toBeInTheDocument();
    });
  });
});
