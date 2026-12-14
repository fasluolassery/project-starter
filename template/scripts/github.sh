#!/usr/bin/env bash
# Turns on, or checks, the GitHub settings that make auto-merge safe.
#   npm run github:setup   the owner runs this once, after the first push
#   npm run github:check   the work queue runs this before it starts
set -euo pipefail

checks=("Checks" "Browser tests" "Secret scan" "PR rules")
repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)

setup() {
  local contexts
  contexts=$(printf '%s\n' "${checks[@]}" | jq -R . | jq -sc .)

  # Protection first: auto-merge without it would merge before the checks finish.
  jq -n --argjson contexts "$contexts" '{
    required_status_checks: {strict: false, contexts: $contexts},
    enforce_admins: true,
    required_pull_request_reviews: {required_approving_review_count: 0},
    restrictions: null,
    required_conversation_resolution: true,
    allow_force_pushes: false,
    allow_deletions: false
  }' | gh api --method PUT "repos/$repo/branches/main/protection" --input - >/dev/null || {
    echo "GitHub refused to protect main. A private repo needs a paid GitHub plan for this." >&2
    echo "Auto-merge was left off, because it isn't safe without protection." >&2
    exit 1
  }

  gh api --method PATCH "repos/$repo" \
    -F allow_auto_merge=true -F delete_branch_on_merge=true \
    -F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
    -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY >/dev/null

  gh label create ready --color 0E8A16 --description "The owner approved this for the queue" --force
  gh label create in-progress --color FBCA04 --description "Being worked on" --force
  gh label create blocked --color B60205 --description "Stuck: the last comment says why" --force
  gh label create needs-decision --color D93F0B --description "Waiting for the owner to choose" --force
  gh label create owner-approved --color 5319E7 --description "The owner read this high-risk change" --force
  gh label create dependencies --color 0366D6 --description "Package updates" --force
  check
}

check() {
  local bad=0 protection auto
  auto=$(gh api "repos/$repo" --jq .allow_auto_merge)
  [ "$auto" = true ] || { echo "Auto-merge is off."; bad=1; }
  if protection=$(gh api "repos/$repo/branches/main/protection" 2>/dev/null); then
    for name in "${checks[@]}"; do
      jq -e --arg n "$name" '.required_status_checks.contexts // [] | index($n)' <<<"$protection" >/dev/null ||
        { echo "\"$name\" is not a required check."; bad=1; }
    done
    jq -e .enforce_admins.enabled <<<"$protection" >/dev/null || { echo "Admins can skip the rules."; bad=1; }
  else
    echo "main is not protected."; bad=1
  fi
  [ "$bad" = 0 ] || { echo "NOT SAFE for the work queue. Run: npm run github:setup" >&2; exit 1; }
  echo "SAFE: $repo is protected and auto-merge is on."
}

case "${1:-}" in
  setup) setup ;;
  check) check ;;
  *) echo "Use: github.sh setup|check" >&2; exit 2 ;;
esac
