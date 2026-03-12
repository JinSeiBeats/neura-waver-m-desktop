# /odyn-new-feature — Guided Feature Development

## Description
Guided workflow for building new features in the ODYN monorepo, with architecture-aware planning.

## Steps

1. **Classify the feature**
   - Ask: "What are you building?" if not already clear
   - Categories:
     - **Web** — ODYN Hub or ODYN Maker (Next.js App Router)
     - **Firmware** — Device firmware (Python, MicroPython)
     - **CAD** — 3D models and parametric designs (OpenSCAD)
     - **Cross-cutting** — Touches multiple layers (web + firmware + CAD)

2. **Explore existing code** (spawn Explore agent)
   - Search for related patterns in the codebase
   - Find similar features already implemented
   - Identify reusable components, utilities, or shared code
   - Check if the feature touches shared packages

3. **Plan the approach** (spawn Plan agent)
   - Design the implementation approach
   - List files to create/modify
   - Identify dependencies and potential conflicts
   - Estimate scope (small/medium/large)

4. **Web features** (apps/odyn-hub or apps/odyn-maker)
   - Follow Next.js App Router conventions (page.tsx, layout.tsx, loading.tsx)
   - Check if logic belongs in `packages/shared` or app-specific
   - Use server actions for mutations, server components by default
   - Add translations if user-facing (next-intl pattern)
   - Use device-key abstraction if touching device data

5. **Firmware features** (packages/firmware-sdk, devices/*/firmware)
   - Use firmware-sdk base classes for common patterns
   - Check pin assignments for conflicts with existing peripherals
   - Write pytest tests in `devices/<device>/firmware/tests/`
   - Validate thermal/power constraints

6. **CAD features** (packages/cad-lib, devices/*/cad)
   - Use cad-lib utilities for common geometry
   - Check dimension compatibility with existing enclosures
   - Validate wall thickness and print constraints
   - Generate STL previews if possible

7. **Cross-cutting features**
   - Spawn parallel verification agents (one per affected layer)
   - Ensure API contracts between web and firmware are consistent
   - Update shared types in `packages/config` if needed

8. **Create feature branch and start**
   - Branch: `<name>/feat-<description>`
   - Implement incrementally, testing each step
   - Suggest `/odyn-test` when implementation is ready

## Trigger
- Developer wants to build something new
- Developer explicitly runs `/odyn-new-feature`
