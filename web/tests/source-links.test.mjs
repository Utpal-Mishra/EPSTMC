import assert from 'node:assert/strict';
import {test} from 'node:test';
import {page} from '../worker/ui.js';

function renderers() {
  const script = page.match(/<script>([\s\S]*)<\/script>/)[1];
  const escape = script.slice(script.indexOf('const h='), script.indexOf('\nlet feedItems='));
  const helpers = script.slice(script.indexOf('function publisherURL'), script.indexOf('function label()'));
  const headlines = script.slice(script.indexOf('function sourceHeadline'), script.indexOf('function marketMonitor'));
  return new Function(escape + helpers + headlines +
    '\nfunction newsWhen() { return "Published date"; }\nreturn {refs, sourceHeadline};')();
}

test('claim citations link to the exact original document with a descriptive title', () => {
  const {refs} = renderers();
  const result = refs(['known', 'known'], {sources: [{
    id: 'known', publisher: 'Original Publisher', title: 'An article <title>',
    url: 'https://publisher.example/story?id=22&edition=uk#evidence'
  }]});
  assert.equal((result.match(/<a /g) || []).length, 1);
  assert.match(result, /href="https:\/\/publisher\.example\/story\?id=22&amp;edition=uk#evidence"/);
  assert.match(result, /Original Publisher · An article &lt;title&gt;/);
  assert.match(result, /target="_blank" rel="noopener noreferrer"/);
});

test('unavailable citations remain visible without a clickable invalid destination', () => {
  const {refs} = renderers();
  const result = refs(['missing', 'unsafe'], {sources: [{
    id: 'unsafe', publisher: 'Publisher', title: 'Invalid source', url: 'javascript:alert(1)'
  }]});
  assert.match(result, /Source reference unavailable/);
  assert.match(result, /source link unavailable/);
  assert.doesNotMatch(result, /<a /);
});

test('headline title and source credit both lead to the article', () => {
  const {sourceHeadline} = renderers();
  const result = sourceHeadline({url: 'https://publisher.example/story',
    source_home: 'https://publisher.example/', title: 'A headline', publisher: 'Publisher'});
  assert.equal(result.match(/href="https:\/\/publisher\.example\/story"/g)?.length, 2);
  assert.match(result, /Read at Publisher/);
});
