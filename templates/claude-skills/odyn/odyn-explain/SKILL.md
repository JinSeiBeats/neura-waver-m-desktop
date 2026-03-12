# /odyn-explain — Architecture Explainer

## Description
Explain ODYN architecture and codebase concepts to developers, using parallel exploration and progressive teaching.

## Steps

1. **Identify the topic**
   - Use the developer's question or infer from context
   - Examples: "How does firmware-sdk work?", "What's the device-key system?", "How do web apps connect to devices?"

2. **Spawn parallel Explore agents** (up to 3)
   - **Agent 1 — Web architecture**: Search `apps/`, `packages/shared/`
     - App Router structure, shared components, server actions
   - **Agent 2 — Firmware architecture**: Search `packages/firmware-sdk/`, `devices/*/firmware/`
     - Base classes, device drivers, pin management, communication protocols
   - **Agent 3 — Config/CAD architecture**: Search `packages/config/`, `packages/cad-lib/`
     - Device-key abstraction, parametric CAD patterns, dimension system

3. **Synthesize findings**
   - Combine agent results into a coherent explanation
   - Start with the high-level concept (WHY it exists)
   - Then explain the structure (HOW it's organized)
   - Then show specifics (WHAT the code looks like)

4. **Draw ASCII diagrams where helpful**
   - Monorepo structure diagrams
   - Data flow diagrams (web -> API -> firmware -> hardware)
   - Dependency graphs between packages
   - Example:
     ```
     apps/odyn-hub ──> packages/shared
                   ──> packages/config
     devices/*/firmware ──> packages/firmware-sdk
     devices/*/cad ──> packages/cad-lib
     ```

5. **Suggest related files to read**
   - List 3-5 key files the developer should look at
   - Use absolute paths
   - Explain what each file does and why it matters

6. **Offer follow-up**
   - "Want me to explain any of these in more detail?"
   - "Want to see a specific example?"
   - Suggest related skills: `/odyn-new-feature` to build, `/odyn-test` to test

## Trigger
- Developer asks "how does X work?" or "explain Y"
- Developer explicitly runs `/odyn-explain <topic>`
