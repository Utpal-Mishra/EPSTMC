import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evidenceTimelineMarkup,browserMedia} from '../worker/media-ui.js';
import {editorialCSS} from '../worker/editorial-design.js';
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
test('evidence timeline uses the shared heading and metadata hierarchy without clipping event titles',()=>{
 const longTitle='A long title '.repeat(30)+'<script>';
 const html=evidenceTimelineMarkup({coverage_start:'2025-01-14',coverage_end:'2026-11-06',timeline:[{event_date:'2025-01-14',kind:'fact',title:longTitle},{event_date:'2026-11-06',kind:'fact',title:'Second event'}]},escape);
 assert.match(html,/<h2>Selected evidence timeline<\/h2>/);
 assert.ok(html.includes('<h3>'+escape(longTitle)+'</h3>'));
 assert.ok(html.includes('<time datetime="2025-01-14">'));
 assert.ok(html.indexOf('2025-01-14</time>')<html.indexOf('2026-11-06</time>'));
 assert.doesNotMatch(html,/<script>|<img|<svg|font-size/);
 assert.match(editorialCSS,/\.evidence-timeline-diagram\{[^}]*overflow-wrap:anywhere/);
 assert.match(browserMedia,/isEvidenceDiagram\?[^\n]*evidenceTimelineMarkup/);
 new Function(browserMedia);
});
