'use strict';

// Shared by the isolated extension world and the self-contained demo.
const InboxRules = (() => {
  const signals = new Map([
    ['octicon-issue-opened', 'open'],
    ['octicon-git-pull-request', 'open'],
    ['octicon-issue-reopened', 'reopened'],
    ['octicon-git-merge', 'merged'],
    ['octicon-issue-closed', 'closed'],
    ['octicon-git-pull-request-closed', 'closed'],
    ['octicon-skip', 'closed'],
    ['octicon-git-pull-request-draft', 'unknown']
  ]);
  const statuses = ['open', 'reopened', 'merged', 'closed', 'unknown'];
  const priority = status => status === 'open' || status === 'reopened';

  function classify(tokens) {
    const found = new Set();
    for (const token of tokens) if (signals.has(token)) found.add(signals.get(token));
    return found.size === 1 ? [...found][0] : 'unknown';
  }

  function show(status, mode, keep = true) {
    if (status === 'unknown' && keep) return true;
    if (mode === 'focus') return priority(status);
    return !statuses.includes(mode) || mode === status;
  }

  const inbox = path => /^\/notifications(?:\/(?:saved|done|beta|filters\/\d+))?\/?$/.test(path);
  return { classify, show, priority, statuses, inbox };
})();
if (typeof module !== 'undefined') module.exports = InboxRules;
