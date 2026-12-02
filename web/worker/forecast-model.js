/** CF-01: private candidate contracts; validation does not grant publication. */
import {must, cleanText, identifier, day} from './model.js';

const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function text(x, label) { must(cleanText(x), 'Missing or invalid ' + label); }
function list(x, label, min = 0) {
  must(Array.isArray(x) && x.length >= min && x.length <= 100, 'Invalid ' + label);
}
function time(x, label) {
  must(typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(x)
    && day(x.slice(0, 10)) && Number.isFinite(Date.parse(x))
    && new Date(x).toISOString().slice(0, 19) === x.slice(0, 19), 'Invalid UTC ' + label);
  return Date.parse(x);
}
function refs(ids, known, label, min = 0) {
  list(ids, label, min);
  must(new Set(ids).size === ids.length && ids.every(id => known.has(id)), 'Unknown or duplicate ' + label);
}
function strings(items, label, min = 0) { list(items, label, min); items.forEach(x => text(x, label)); }
function identity(x, label) { must(identifier(x), 'Invalid ' + label); }
function unique(items, label) {
  list(items, label);
  const ids = new Set();
  for (const item of items) {
    must(object(item), 'Invalid ' + label + ' record'); identity(item.id, label + ' ID');
    must(!ids.has(item.id), 'Duplicate ' + label + ' ID'); ids.add(item.id);
  }
  return ids;
}

export function validateContext(context) {
  must(object(context), 'Context must be an object');
  must(context.schema_version === 1, 'Unsupported context schema');
  identity(context.id, 'context ID'); identity(context.event_id, 'event ID');
  identity(context.story_id, 'story ID');
  must(Number.isSafeInteger(context.story_version) && context.story_version > 0, 'Invalid story version');
  const cutoff = time(context.evidence_cutoff, 'evidence cutoff');
  list(context.sources, 'sources', 1);
  const known = unique(context.sources, 'source');
  for (const source of context.sources) {
    for (const field of ['publisher', 'title', 'geographic_scope', 'rights', 'independence_group']) text(source[field], 'source ' + field);
    let url; try { url = new URL(source.url); } catch { must(false, 'Invalid source URL'); }
    must(url.protocol === 'https:' && !!url.hostname && !url.username && !url.password, 'Invalid source URL');
    const published = time(source.published_at, 'publication time');
    const knownAt = time(source.first_known_at, 'first-known time');
    const retrieved = time(source.retrieved_at, 'retrieval time');
    must(published <= knownAt && knownAt <= retrieved && retrieved <= cutoff, 'Source information exceeds cutoff or has inconsistent dates');
    must(['active', 'disputed', 'retracted'].includes(source.status), 'Invalid source status');
  }
  unique(context.history, 'historical interpretation');
  for (const entry of context.history) {
    for (const field of ['text', 'limitations']) text(entry[field], 'history ' + field);
    must(day(entry.event_date) && entry.event_date <= context.evidence_cutoff.slice(0, 10), 'Invalid historical event date');
    must(['background', 'trigger', 'stated-motive', 'hypothesis'].includes(entry.kind), 'Invalid historical interpretation kind');
    refs(entry.source_ids, known, 'historical sources', 1);
  }
  unique(context.impacts, 'impact');
  for (const impact of context.impacts) {
    for (const field of ['pathway', 'affected', 'timeframe', 'limitations']) text(impact[field], 'impact ' + field);
    must(['observed-association', 'supported-mechanism', 'untested-hypothesis'].includes(impact.evidential_status), 'Invalid impact evidential status');
    refs(impact.source_ids, known, 'impact sources', 1);
  }
  strings(context.gaps, 'coverage gaps', 1);
  return context;
}

export function validateForecast(forecast, context) {
  validateContext(context);
  must(object(forecast), 'Forecast must be an object');
  must(forecast.schema_version === 1, 'Unsupported forecast schema');
  for (const field of ['id', 'context_id', 'event_id', 'story_id']) identity(forecast[field], field);
  must(forecast.context_id === context.id && forecast.event_id === context.event_id
    && forecast.story_id === context.story_id && forecast.story_version === context.story_version, 'Forecast context/version mismatch');
  const issued = time(forecast.issued_at, 'issue time');
  must(forecast.evidence_cutoff === context.evidence_cutoff && time(forecast.evidence_cutoff, 'cutoff') <= issued, 'Invalid forecast cutoff');
  must(time(forecast.deadline, 'deadline') > issued, 'Deadline must follow issue time');
  for (const field of ['question', 'jurisdiction', 'target', 'horizon', 'model_version', 'prompt_version', 'data_version']) text(forecast[field], field);
  must(['binary', 'numeric'].includes(forecast.outcome_type), 'Invalid outcome type');
  must(object(forecast.baseline) && Number.isFinite(forecast.baseline.value), 'Invalid frozen baseline');
  text(forecast.baseline.units, 'baseline units');
  must(time(forecast.baseline.observed_at, 'baseline observation') <= time(forecast.evidence_cutoff, 'cutoff')
    && time(forecast.baseline.available_at, 'baseline availability') <= time(forecast.evidence_cutoff, 'cutoff')
    && Date.parse(forecast.baseline.observed_at) <= Date.parse(forecast.baseline.available_at), 'Baseline not available at cutoff');
  must(object(forecast.resolution), 'Missing resolution contract');
  for (const field of ['rule', 'missing_data_rule']) text(forecast.resolution[field], 'resolution ' + field);
  const known = new Set(context.sources.map(x => x.id));
  refs([forecast.baseline.source_id], known, 'baseline source', 1);
  refs([forecast.resolution.source_id], known, 'resolution source', 1);
  refs(forecast.supporting_source_ids, known, 'supporting sources');
  refs(forecast.contradicting_source_ids, known, 'contradicting sources');
  strings(forecast.missing_factors, 'missing factors'); strings(forecast.assumptions, 'assumptions');
  must(object(forecast.review), 'Missing review status');
  for (const field of ['evidence', 'forecast', 'editorial']) must(['pending', 'approved', 'rejected'].includes(forecast.review[field]), 'Invalid ' + field + ' review status');
  must(forecast.mode === 'shadow', 'CF-01 only supports private shadow candidates');
  must(['forecast', 'abstained'].includes(forecast.status), 'Invalid forecast status');
  if (forecast.supersedes_id != null) {
    identity(forecast.supersedes_id, 'superseded forecast ID');
    must(forecast.supersedes_id !== forecast.id, 'Forecast cannot supersede itself'); text(forecast.revision_reason, 'revision reason');
  }
  if (forecast.status === 'abstained') {
    text(forecast.abstention_reason, 'abstention reason');
    must(forecast.probability == null && forecast.estimate == null, 'Abstention cannot contain an estimate');
  } else if (forecast.outcome_type === 'binary') {
    must(forecast.estimate == null, 'Binary forecasts cannot contain numeric estimates');
    if (forecast.probability != null) {
      must(typeof forecast.probability === 'number' && Number.isFinite(forecast.probability)
        && forecast.probability >= 0 && forecast.probability <= 1, 'Invalid probability');
      text(forecast.probability_method, 'probability estimation method');
      must(forecast.calibration_status === 'unverified', 'Validated calibration is not established by CF-01');
    }
  } else {
    must(forecast.probability == null, 'Numeric forecasts require a numeric estimate, not binary probability');
    must(object(forecast.estimate) && Number.isFinite(forecast.estimate.lower)
      && Number.isFinite(forecast.estimate.upper) && forecast.estimate.lower <= forecast.estimate.upper, 'Invalid numeric range');
    text(forecast.estimate.units, 'estimate units'); text(forecast.estimate.method, 'estimate method');
    must(forecast.estimate.units === forecast.baseline.units, 'Estimate and baseline units differ');
  }
  return forecast;
}
