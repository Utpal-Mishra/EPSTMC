import test from 'node:test';
import assert from 'node:assert/strict';
import {validateContext, validateForecast} from '../worker/forecast-model.js';

function fixture() {
  const context = {
    schema_version:1,id:'context-1',event_id:'event-1',story_id:'story-1',story_version:1,
    evidence_cutoff:'2026-11-28T10:00:00Z',
    sources:[{id:'series-1',url:'https://example.org/series',publisher:'Synthetic fixture',title:'Synthetic observations',
      published_at:'2026-11-27T09:00:00Z',first_known_at:'2026-11-27T09:00:00Z',retrieved_at:'2026-11-28T09:00:00Z',
      geographic_scope:'Synthetic jurisdiction',rights:'Test fixture only',independence_group:'original-series',status:'active'}],
    history:[{id:'history-1',event_date:'2026-11-27',kind:'hypothesis',text:'Possible mechanism',limitations:'Not causal proof',source_ids:['series-1']}],
    impacts:[{id:'impact-1',pathway:'Possible transmission',affected:'Synthetic sector',timeframe:'30 days',limitations:'Unverified mechanism',evidential_status:'untested-hypothesis',source_ids:['series-1']}],
    gaps:['Synthetic data only']
  };
  const forecast = {
    schema_version:1,id:'forecast-1',context_id:'context-1',event_id:'event-1',story_id:'story-1',story_version:1,
    question:'Will the synthetic daily index exceed 110 at the deadline?',jurisdiction:'Synthetic jurisdiction',target:'Daily test index above 110',
    issued_at:'2026-11-28T11:00:00Z',evidence_cutoff:context.evidence_cutoff,deadline:'2026-12-28T11:00:00Z',horizon:'30 days',outcome_type:'binary',
    baseline:{value:100,units:'index points',observed_at:'2026-11-27T08:00:00Z',available_at:'2026-11-27T09:00:00Z',source_id:'series-1'},
    resolution:{source_id:'series-1',rule:'Resolve yes if the published daily value for 28 December exceeds 110.',missing_data_rule:'Keep unresolved until the named observation is available.'},
    supporting_source_ids:['series-1'],contradicting_source_ids:[],missing_factors:['No real indicators'],assumptions:['Synthetic index definition remains fixed'],
    model_version:'baseline-v1',prompt_version:'none',data_version:'synthetic-v1',review:{evidence:'pending',forecast:'pending',editorial:'pending'},mode:'shadow',status:'forecast'
  };
  return {context,forecast};
}

test('accepts shadow candidate without invented probability and does not mutate input',()=>{
  const {context,forecast}=fixture(); const before=JSON.stringify({context,forecast});
  assert.equal(validateContext(context),context); assert.equal(validateForecast(forecast,context),forecast);
  assert.equal(JSON.stringify({context,forecast}),before);
});
test('retains competing historical hypotheses and syndication grouping',()=>{
  const {context}=fixture(); context.history.push({...context.history[0],id:'history-2',text:'Competing interpretation'});
  context.sources.push({...context.sources[0],id:'copy-1'});
  validateContext(context); assert.equal(new Set(context.sources.map(s=>s.independence_group)).size,1);
});
for (const [label,change] of [
  ['future retrieval',x=>x.context.sources[0].retrieved_at='2026-11-28T12:00:00Z'],
  ['first-known after retrieval',x=>x.context.sources[0].first_known_at='2026-11-28T09:30:00Z'],
  ['invalid calendar date',x=>x.context.sources[0].published_at='2026-02-30T09:00:00Z'],
  ['invalid clock',x=>x.context.evidence_cutoff='2026-11-28T24:00:00Z'],
  ['date-only timestamp',x=>x.context.evidence_cutoff='2026-11-28'],
  ['unknown evidence',x=>x.context.history[0].source_ids=['absent']],
  ['duplicate evidence',x=>x.context.sources.push({...x.context.sources[0]})],
  ['duplicate reference',x=>x.context.history[0].source_ids.push('series-1')],
  ['unlabelled impact',x=>delete x.context.impacts[0].evidential_status],
  ['future history',x=>x.context.history[0].event_date='2026-12-01'],
  ['credential URL',x=>x.context.sources[0].url='https://user:pass@example.org'],
  ['missing gap',x=>x.context.gaps=[]],
  ['wrong story version',x=>x.forecast.story_version=2],
  ['cutoff after issue',x=>x.forecast.issued_at='2026-11-28T09:00:00Z'],
  ['expired deadline',x=>x.forecast.deadline=x.forecast.issued_at],
  ['revised baseline leakage',x=>x.forecast.baseline.available_at='2026-11-28T12:00:00Z'],
  ['unknown resolution source',x=>x.forecast.resolution.source_id='unknown'],
  ['missing resolution rule',x=>delete x.forecast.resolution.rule],
  ['missing data rule',x=>delete x.forecast.resolution.missing_data_rule],
  ['unsupported public mode',x=>x.forecast.mode='public'],
  ['self supersession',x=>x.forecast.supersedes_id=x.forecast.id],
  ['revision without reason',x=>x.forecast.supersedes_id='forecast-0'],
  ['missing probability method',x=>x.forecast.probability=0.6],
  ['false calibration claim',x=>Object.assign(x.forecast,{probability:0.6,probability_method:'Synthetic base rate',calibration_status:'validated'})],
  ['nonfinite probability',x=>Object.assign(x.forecast,{probability:NaN,probability_method:'Test',calibration_status:'unverified'})],
  ['out-of-range probability',x=>Object.assign(x.forecast,{probability:1.1,probability_method:'Test',calibration_status:'unverified'})],
  ['abstention with probability',x=>Object.assign(x.forecast,{status:'abstained',abstention_reason:'Missing data',probability:0.5})],
  ['abstention without reason',x=>x.forecast.status='abstained'],
  ['reversed numeric range',x=>Object.assign(x.forecast,{outcome_type:'numeric',estimate:{lower:120,upper:100,units:'index points',method:'Synthetic'}})],
  ['numeric unit mismatch',x=>Object.assign(x.forecast,{outcome_type:'numeric',estimate:{lower:100,upper:120,units:'USD',method:'Synthetic'}})]
]) test('rejects '+label,()=>{const x=fixture();change(x);assert.throws(()=>validateForecast(x.forecast,x.context));});

test('allows documented probability and abstention as separate candidates',()=>{
  const {context,forecast}=fixture();Object.assign(forecast,{probability:0.6,probability_method:'Synthetic empirical base rate',calibration_status:'unverified'});
  validateForecast(forecast,context);delete forecast.probability;
  Object.assign(forecast,{status:'abstained',abstention_reason:'Insufficient observations'});validateForecast(forecast,context);
});
test('accepts numeric range and traceable revision',()=>{
  const {context,forecast}=fixture();Object.assign(forecast,{outcome_type:'numeric',estimate:{lower:95,upper:115,units:'index points',method:'Synthetic range'},supersedes_id:'forecast-0',revision_reason:'New cutoff snapshot'});
  validateForecast(forecast,context);
});
