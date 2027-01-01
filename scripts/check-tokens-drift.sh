#!/usr/bin/env bash
set -euo pipefail

# The admin design system is deliberately a byte-identical copy of the web
# tokens. A package would be premature with only two consumers; drift is not.
web_tokens="${INTROLEE_WEB_TOKENS_PATH:-../introlee-web/styles/tokens.css}"
admin_tokens="styles/tokens.css"

if [[ ! -f "$web_tokens" ]]; then
  echo "Cannot find introlee-web tokens at $web_tokens" >&2
  exit 2
fi

cmp -s "$admin_tokens" "$web_tokens" || {
  echo "styles/tokens.css differs from introlee-web. Update tokens in introlee-web first, then copy exactly." >&2
  exit 1
}
