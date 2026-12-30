#!/bin/bash

set -euo pipefail

SEARCH_ROOT="${1:-.}"
TODAY="$(date +%F)"
FOUND=0

while IFS= read -r -d '' file; do
  printf '%s\n' "${file}"
  FOUND=1
done < <(
  find "${SEARCH_ROOT}" -type f \( -name "${TODAY}.png" -o -name "${TODAY}.PNG" \) -print0
)

if [[ "${FOUND}" -eq 0 ]]; then
  echo "No PNG found for today (${TODAY}) under ${SEARCH_ROOT}" >&2
  exit 1
fi
