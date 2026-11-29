const test = require('node:test');
const assert = require('node:assert/strict');
const { matchesStep } = require('./filters.js');

const step = {
  name: 'Happy Feet',
  aliases: ['Heel Toe'],
  styles: ['Middle school', 'Footwork']
};

test('matches a step by name or alias', () => {
  assert.equal(matchesStep(step, 'happy', ''), true);
  assert.equal(matchesStep(step, 'heel', ''), true);
});

test('matches a step by one of its styles', () => {
  assert.equal(matchesStep(step, '', 'Footwork'), true);
  assert.equal(matchesStep(step, '', 'Popping'), false);
});

test('combines the search and style filters', () => {
  assert.equal(matchesStep(step, 'happy', 'Middle school'), true);
  assert.equal(matchesStep(step, 'happy', 'Popping'), false);
});
