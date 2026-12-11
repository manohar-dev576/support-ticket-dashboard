import test from 'node:test';
import assert from 'node:assert/strict';

test('Intentional failing test', () => {
    assert.equal(10 + 5, 20);
});
