import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from './strings.ts';

test('sceneCount: none, one kind, both kinds', () => {
  assert.equal(t('en').sceneCount(0, 0), 'No credit scenes');
  assert.equal(t('en').sceneCount(0, 1), '1 credit scene: 1 post');
  assert.equal(t('vi').sceneCount(2, 1), '3 cảnh credit: 2 giữa, 1 sau');
});
