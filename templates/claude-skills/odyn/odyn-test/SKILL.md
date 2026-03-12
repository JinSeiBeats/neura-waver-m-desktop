# /odyn-test — Dual-Stack Test Generation

## Description
Generate and run tests for Python firmware or TypeScript web code, following existing conventions.

## Steps

1. **Identify the target**
   - Determine from context or ask: "What do you want to test?"
   - Classify:
     - **Python firmware** — files in `devices/*/firmware/` or `packages/firmware-sdk/`
     - **TypeScript web** — files in `apps/*/src/` or `packages/shared/src/`

2. **Find existing test patterns**
   - For Python: search `devices/*/firmware/tests/` and `packages/firmware-sdk/tests/`
   - For TypeScript: search `packages/*/__tests__/` and `apps/*/src/**/*.test.ts`
   - Identify: naming conventions, test structure, mocking patterns, fixtures

3. **Generate tests for Python firmware**
   - Framework: `pytest`
   - Test file location: `devices/<device>/firmware/tests/test_<module>.py`
   - Patterns:
     - Use `pytest.fixture` for device setup/teardown
     - Mock hardware interfaces (GPIO, I2C, SPI)
     - Test state machines with explicit state transitions
     - Test edge cases: power loss, sensor failure, thermal limits
   - Include docstrings explaining what each test verifies

4. **Generate tests for TypeScript web**
   - Framework: `vitest`
   - Test file location: alongside source as `<file>.test.ts` or in `__tests__/`
   - Patterns:
     - Use `describe`/`it` blocks with clear descriptions
     - Mock external dependencies (database, API calls)
     - Test server actions with mock request/response
     - Test component rendering if applicable
   - Use `expect` assertions with specific matchers

5. **Run tests and verify**
   - Python: `cd <device-dir> && python -m pytest tests/ -v`
   - TypeScript: `pnpm turbo test --filter=<package>`
   - Report: passed, failed, skipped counts
   - If failures: analyze and suggest fixes

6. **Report coverage** (if available)
   - Python: `python -m pytest --cov=. --cov-report=term-missing`
   - TypeScript: `pnpm turbo test --filter=<package> -- --coverage`
   - Highlight untested code paths

## Trigger
- Developer wants to write or run tests
- Developer explicitly runs `/odyn-test <target>`
