# /odyn-perf — Performance Audit

## Description
Performance audit across the ODYN ecosystem: web bundle analysis, firmware thermal/power profiling, and CAD render benchmarks.

## Steps

1. **Classify the audit target**
   - Ask or infer: "What should I audit?"
   - Categories:
     - **Web** — Bundle size, Lighthouse scores, server action timing
     - **Firmware** — Thermal performance, fan curves, power consumption
     - **CAD** — Render times, geometry complexity, wall thickness
     - **All** — Run all audits in parallel

2. **Web performance audit**
   - Run `pnpm turbo build --filter=<app>` and capture output
   - Analyze bundle sizes from Next.js build output:
     - Flag pages over 200KB (First Load JS)
     - Flag shared chunks over 100KB
   - Check for common issues:
     - Client components that should be server components
     - Missing `dynamic()` imports for heavy components
     - Unoptimized images (missing next/image)
   - If dev server running: use Chrome DevTools MCP for Lighthouse audit
     - `lighthouse_audit` on key pages
     - Report: Performance, Accessibility, Best Practices, SEO scores

3. **Firmware performance audit**
   - Analyze thermal management code:
     - Fan response curve parameters (PID tuning)
     - Temperature sensor polling intervals
     - Thermal runaway detection thresholds
   - Analyze power consumption patterns:
     - Sleep mode implementation
     - Peripheral power gating
     - ADC sampling rates vs. need
   - Check for blocking operations in main loop

4. **CAD performance audit**
   - Analyze OpenSCAD files for complexity:
     - `$fn` values (high values = slow renders)
     - Nested boolean operations (union/difference/intersection depth)
     - Module reuse vs. copy-paste geometry
   - Check wall thickness compliance (minimum printable thickness)
   - Check dimension compatibility between mating parts

5. **Report findings**
   - Group by severity: Critical, Warning, Info
   - Include specific file paths and line numbers
   - Provide actionable suggestions for each finding
   - Estimate impact of each optimization

## Trigger
- Developer asks about performance
- Developer explicitly runs `/odyn-perf <target>`
