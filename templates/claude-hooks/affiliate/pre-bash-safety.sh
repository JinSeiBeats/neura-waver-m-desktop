#!/bin/bash
# Prevent dangerous operations in affiliate-manager context

COMMAND="$1"

# Block direct DB writes to finder databases
if echo "$COMMAND" | grep -qiE "(INSERT|UPDATE|DELETE).*finder_(filament|resin|machine|finder)"; then
  echo "BLOCKED: Direct writes to finder DBs are not allowed. Use the sync layer."
  exit 1
fi

# Block unthrottled curl/wget to external sites
if echo "$COMMAND" | grep -qiE "while.*curl|for.*wget|xargs.*curl"; then
  echo "BLOCKED: Bulk HTTP requests must go through the crawler with rate limiting."
  exit 1
fi
