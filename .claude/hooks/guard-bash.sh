#!/bin/bash
# PreToolUse(Bash) guardrail: refuses commands that print real env files or rewrite git history / discard work.
# A guardrail, not a sandbox: permissions.deny covers Read/Edit; this covers the shell. See .claude/rules/security-hardening.md.
cmd=$(jq -r '.tool_input.command // ""')

deny() {
  jq -n --arg r "$1" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $r}}'
  exit 0
}

# Allowed uses of .env: loading it into a process (the project's test commands) and the placeholder file.
rest=$(printf '%s' "$cmd" | sed -E 's/--env-file[= ][^ ]*//g; s/\.env\.example//g')
if printf '%s' "$rest" | grep -qE '(^|[^A-Za-z0-9_-])\.env(\.[A-Za-z]+)*($|[^A-Za-z0-9_.-])' &&
   printf '%s' "$rest" | grep -qE '(^|[^A-Za-z0-9_-])(cat|less|more|head|tail|grep|egrep|rg|sed|awk|bat|strings|xxd|od|hexdump|base64|nl|tac|sort|cut|tee|cp|mv|scp|rsync|curl|source|jq|vi|vim|nano|open|code|python3?|node)($|[^A-Za-z0-9_-])|(^|[;&|]) *\. '; then
  deny "Reading a real env file (.env, .env.local, ...) is blocked: secrets must not enter the transcript. Use --env-file=.env to load it, or read .env.example."
fi

g='(^|[;&|(]) *git( +-[A-Za-z]+ +[^ ]+)* +'
printf '%s' "$cmd" | grep -qE "${g}push( .*)? (--force|--force-with-lease|-[A-Za-z]*f)( |=|$)" && deny "git push --force is blocked: it rewrites shared history. Ask the user to run it."
printf '%s' "$cmd" | grep -qE "${g}reset .*--hard" && deny "git reset --hard is blocked: it discards uncommitted work. Ask the user."
printf '%s' "$cmd" | grep -qE "${g}clean( .*)? -[A-Za-z]*f" && deny "git clean -f is blocked: it deletes untracked files. Ask the user."
printf '%s' "$cmd" | grep -qE "${g}(checkout|restore)( .*)? (-- )?\.( |$)" && deny "Discarding every change (git checkout/restore .) is blocked. Ask the user."
printf '%s' "$cmd" | grep -qE "${g}branch( .*)? -D( |$)" && deny "git branch -D is blocked: it deletes unmerged work. Ask the user."
printf '%s' "$cmd" | grep -qE "${g}(commit|push|merge|rebase)( .*)? --no-verify( |$)" && deny "--no-verify is blocked: the pre-commit secret scan must run."
exit 0
