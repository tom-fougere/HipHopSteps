const test = require('node:test');
const assert = require('node:assert/strict');
const { matchesStep, youtubeId } = require('./filters.js');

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

test('finds the video id in YouTube links only', () => {
  for (const link of [
    'https://www.youtube.com/shorts/WbK2Lgge22c',
    'https://www.youtube.com/watch?t=5&v=WbK2Lgge22c',
    'https://youtu.be/WbK2Lgge22c?si=abc'
  ]) assert.equal(youtubeId(link), 'WbK2Lgge22c');
  assert.equal(youtubeId('https://www.steezy.co/posts/how-to-do-the-fila'), null);
  assert.equal(youtubeId('https://example.com/?u=https://youtu.be/WbK2Lgge22c'), null);
});
