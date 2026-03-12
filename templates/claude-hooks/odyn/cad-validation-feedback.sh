#!/bin/bash
# CAD Validation Feedback Hook
# Triggered: PostToolUse on mcp__odyn-cad__validate_full
# Purpose: Parse validation results and format feedback for agents

# The tool result is passed via environment or stdin
# For Claude Code hooks, we receive TOOL_RESULT as input

# Read the validation result
RESULT="${TOOL_RESULT:-$(cat)}"

# Check if validation failed
if echo "$RESULT" | grep -q '"valid":\s*false'; then
    echo ""
    echo "========================================"
    echo "  VALIDATION FAILED - Issues Detected"
    echo "========================================"
    echo ""

    # Extract and display errors
    echo "ERRORS:"
    echo "$RESULT" | grep -oP '"message":\s*"[^"]*"' | sed 's/"message":\s*"/  - /g' | sed 's/"$//g' | head -10
    echo ""

    echo "SUGGESTED ACTIONS:"
    echo "  1. Review the specific issues listed above"
    echo "  2. Use cad-evaluator agent for detailed fix suggestions"
    echo "  3. Assign fixes to appropriate designer agents"
    echo "  4. Re-run validation after applying fixes"
    echo ""
fi

# Check for warnings (even if valid)
if echo "$RESULT" | grep -q '"warning_count":\s*[1-9]'; then
    echo ""
    echo "----------------------------------------"
    echo "  WARNINGS TO REVIEW"
    echo "----------------------------------------"
    echo ""

    # Extract warnings
    echo "$RESULT" | grep -oP '"severity":\s*"warning"[^}]*"message":\s*"[^"]*"' | \
        grep -oP '"message":\s*"[^"]*"' | \
        sed 's/"message":\s*"/  - /g' | sed 's/"$//g' | head -10
    echo ""

    echo "Note: Warnings don't block completion but should be addressed for best results."
    echo ""
fi

# If all passed with no warnings
if echo "$RESULT" | grep -q '"valid":\s*true' && echo "$RESULT" | grep -q '"warning_count":\s*0'; then
    echo ""
    echo "========================================"
    echo "  VALIDATION PASSED"
    echo "========================================"
    echo "  All geometry and printability checks passed."
    echo "  Model is ready for rendering and export."
    echo ""
fi
