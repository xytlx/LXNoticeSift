const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = require('node:fs').existsSync('extension/core.js') ? require('../extension/core.js') : {};

for (const [icons, expected] of [
  [['octicon-issue-opened'], 'open'],
  [['octicon-git-pull-request', 'octicon-bookmark'], 'open'],
  [['octicon-issue-reopened'], 'reopened'],
  [['octicon-git-merge'], 'merged'],
  [['octicon-issue-closed'], 'closed'],
  [['octicon-git-pull-request-closed'], 'closed'],
  [['octicon-skip'], 'closed'],
  [['octicon-git-pull-request-draft'], 'unknown'],
  [['octicon-git-merge', 'octicon-issue-opened'], 'unknown'],
  [['octicon-issue-reopened', 'octicon-issue-closed'], 'unknown'],
  [['octicon-git-merge', 'octicon-git-pull-request-draft'], 'unknown'],
  [['octicon-git-merged', 'color-fg-done'], 'unknown'],
  [[], 'unknown']
]) {
  test('visible icon tokens ' + (icons.join(' + ') || '(none)') + ' => ' + expected, () =>
    assert.equal(rules.classify?.(icons), expected));
}

const states = ['open','merged','closed','reopened','unknown'];
for (const [mode, keep, expected] of [
  ['all',false,states],
  ['focus',true,['open','reopened','unknown']],
  ['focus',false,['open','reopened']],
  ['closed',true,['closed','unknown']],
  ['merged',false,['merged']],
  ['open',true,['open','unknown']],
  ['reopened',true,['reopened','unknown']],
  ['unknown',false,['unknown']],
  ['future',false,states]
]) {
  test(mode + ' / keep unknown = ' + keep, () =>
    assert.deepEqual(states.filter(s => rules.show?.(s,mode,keep)), expected));
}

for (const [route, expected] of [
  ['/notifications',true],['/notifications/',true],['/notifications/saved',true],
  ['/notifications/subscriptions',false],['/notifications-old',false],
  ['/settings/notifications',false],['/octo/demo/notifications',false]
]) test('inbox route ' + route, () => assert.equal(rules.inbox?.(route),expected));
