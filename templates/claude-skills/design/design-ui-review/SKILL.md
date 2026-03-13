---
name: design-ui-review
description: Review design components for quality. Checks accessibility, responsive behavior, design system variant rendering, dark mode, HSL token usage, and component isolation.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__chrome-devtools__take_screenshot
  - mcp__chrome-devtools__navigate_page
  - mcp__chrome-devtools__list_pages
  - mcp__chrome-devtools__select_page
  - mcp__chrome-devtools__new_page
  - mcp__chrome-devtools__lighthouse_audit
  - mcp__chrome-devtools__evaluate_script
  - mcp__chrome-devtools__list_console_messages
  - mcp__chrome-devtools__resize_page
---

# Design UI Review

Quality review for Design ecosystem components. Checks accessibility, cross-variant rendering, responsive behavior, dark mode, token usage, and style isolation.

## How to Use

- `/design-ui-review` -- Full review across all apps
- `/design-ui-review playground` -- Review Playground components
- `/design-ui-review accessibility` -- Accessibility-focused audit
- `/design-ui-review variants` -- Check all 4 design system variants
- `/design-ui-review dark-mode` -- Dark mode rendering check
- `/design-ui-review http://localhost:3003` -- Review a specific URL

## Prerequisites

Dev servers must be running. If not:

```bash
pnpm turbo dev
```

App URLs:
- Design Hub: http://localhost:3006
- Playground: http://localhost:3001
- Theme Studio: http://localhost:3002
- Layout Builder: http://localhost:3003
- UI Generator: http://localhost:3007

## Review Checklist

For each component or page reviewed, check all of the following:

### 1. Accessibility (ARIA, Keyboard, Contrast)

**ARIA labels:**

```bash
# Check for interactive elements missing aria-label or aria-labelledby
grep -rn "<button\|<input\|<select\|<a " apps/ --include="*.tsx" | grep -v "aria-label\|aria-labelledby\|children" | head -20
```

Use Lighthouse accessibility audit via Chrome DevTools for comprehensive checks. Target score: 90+.

**Keyboard navigation:**
- Tab through all interactive elements -- focus order should be logical
- All buttons/links should have visible focus indicators
- Modal dialogs should trap focus
- Escape key should close overlays

**Contrast ratios:**

```javascript
// Run in browser console to check computed styles
document.querySelectorAll('p, span, h1, h2, h3, label, button').forEach(el => {
  const style = getComputedStyle(el);
  console.log(el.tagName, el.textContent?.slice(0, 30), 'color:', style.color, 'bg:', style.backgroundColor);
});
```

Minimum contrast ratios (WCAG AA):
- Normal text: 4.5:1
- Large text (18px+ or 14px+ bold): 3:1
- UI components and graphical objects: 3:1

### 2. Responsive Behavior

Test at three breakpoints using Chrome DevTools resize:

| Breakpoint | Width | What to check |
|------------|-------|--------------|
| Mobile | 375px | Single column, no horizontal overflow, touch targets 44px+ |
| Tablet | 768px | Sidebar collapses or adapts, grid adjusts |
| Desktop | 1280px | Full layout, no wasted space |

For Layout Builder specifically, verify:
- Canvas remains usable at all widths
- Component sidebar collapses on mobile
- Zoom controls are accessible

### 3. Design System Variants (all 4)

Each component must render correctly in all 4 variants. Open Playground (:3001) and switch between them:

| Variant | What to check |
|---------|--------------|
| default | Clean borders, subtle shadows, rounded corners |
| fluent | Acrylic/blur effects render (not just transparent), depth layers visible |
| material | Elevation shadows present, ripple effects on click |
| swiss | Grid alignment, bold typography dominant, minimal decoration |

```bash
# Check that variant-specific styles exist
grep -r "variant.*default\|variant.*fluent\|variant.*material\|variant.*swiss" apps/playground/src/ --include="*.tsx" | wc -l
```

### 4. Dark Mode Support

Toggle dark mode and verify:
- Background switches to dark (HSL lightness < 15%)
- Text switches to light (HSL lightness > 85%)
- All 19 color tokens apply their dark variants
- No elements remain with hardcoded light colors
- Images and icons remain visible
- Borders are visible against dark background

```javascript
// Toggle dark mode programmatically for testing
document.documentElement.classList.toggle('dark');
```

### 5. HSL Token Usage (No Hardcoded Colors)

Scan for hardcoded color values that should use design tokens:

```bash
# Find hardcoded hex colors
grep -rn "#[0-9a-fA-F]\{3,8\}" apps/ --include="*.tsx" --include="*.css" | grep -v "node_modules\|.next" | head -20

# Find hardcoded rgb/rgba values
grep -rn "rgb\|rgba" apps/ --include="*.tsx" --include="*.css" | grep -v "node_modules\|.next\|hsl" | head -20

# Find inline style colors
grep -rn "color:\|backgroundColor:" apps/ --include="*.tsx" | grep -v "node_modules\|.next\|var(--" | head -20
```

All colors should use Tailwind classes that reference CSS custom properties (e.g., `bg-primary`, `text-muted-foreground`), not hardcoded values.

### 6. Component Isolation (No Global Style Leaking)

Verify that component styles do not leak to siblings or parents:

```bash
# Check for global CSS that could leak
grep -rn ":global\|html\|body" apps/ --include="*.css" --include="*.module.css" | grep -v "node_modules\|.next\|globals.css" | head -10

# Check for unscoped Tailwind @apply in non-global files
grep -rn "@apply" apps/ --include="*.css" | grep -v "globals\|node_modules\|.next" | head -10
```

Components should:
- Use Tailwind utility classes (scoped by default)
- Use CSS modules if custom CSS is needed
- Never modify parent or sibling elements
- Never use `!important` unless absolutely necessary

## Output Format

```
Design UI Review
================

Page/Component: <name or URL>
Screenshot:     [taken]

Accessibility:
  ARIA labels:       [OK] / [WARN] <N> missing labels
  Keyboard nav:      [OK] / [FAIL] <issue>
  Contrast:          [OK] / [FAIL] <N> violations
  Lighthouse A11y:   <score>/100

Responsive:
  Mobile (375px):    [OK] / [FAIL] <issue>
  Tablet (768px):    [OK] / [FAIL] <issue>
  Desktop (1280px):  [OK] / [FAIL] <issue>

Variants:
  default:           [OK] / [FAIL]
  fluent:            [OK] / [FAIL]
  material:          [OK] / [FAIL]
  swiss:             [OK] / [FAIL]

Dark Mode:           [OK] / [FAIL] <issue>
Token Usage:         [OK] / [WARN] <N> hardcoded colors found
Style Isolation:     [OK] / [WARN] <N> global leaks found

Verdict: PASS / NEEDS_FIXES

Issues:
  1. <issue + location + suggestion>
  2. <issue + location + suggestion>
```

## Arguments

`$ARGUMENTS` -- URL, app name, or review focus (`accessibility`, `variants`, `dark-mode`)
