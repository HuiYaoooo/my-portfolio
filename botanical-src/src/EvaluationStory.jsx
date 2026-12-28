import { useState, useRef, useId } from 'react';
import { useLanguage } from './i18n.jsx';
import { EvaluationIllustration } from './EvaluationIllustration.jsx';
import { shoppingEvaluation } from './content/shopping-evaluation.js';
import { knowledgeEvaluation } from './content/knowledge-evaluation.js';
import { KnowledgeAssessment } from './KnowledgeAssessment.jsx';
import './evaluation-story.css';

const two=n=>String(n).padStart(2,'0');

function Chapter({n, name, children}) {
  return <section className="ev-chapter" data-chapter={n}>
    <h2 tabIndex={-1}><small>{two(n)}</small>{name}</h2>
    {children}
  </section>;
}

function Rows({items, labels}) {
  return <div className="ev-rows">
    {labels && <div className="ev-row ev-columns" aria-hidden="true">{labels.map(label=><span key={label}>{label}</span>)}</div>}
    {items.map(([name,...rest],i)=><div className="ev-row" key={i}>
      <strong>{name}</strong>{rest.map((entry,j)=><span key={j}>{labels&&<small>{labels[j+1]} </small>}{entry}</span>)}
    </div>)}
  </div>;
}

function Choice({items, value, set, label}) {
  return <div role="group" aria-label={label} className="ev-choice">
    {items.map((name,i)=><button key={i} aria-pressed={i===value} onClick={()=>set(i)}>{name}</button>)}
  </div>;
}

// A single reading order for both pointer and keyboard. Reflow into shorter
// rows on phones, keeping the return path distinct from the forward arrows.
function Flow({nodes,label}) {
  const {t}=useLanguage();
  const [point,select]=useState(0);
  const id=useId();
  return <figure className="ev-plate ev-flow">
    <figcaption>{label}<span>{t('Select a step','点选步骤')}</span></figcaption>
    <div className={'ev-route ev-route--'+nodes.length} role="group" aria-label={label+t(', last step returns to the first','，末步回到起点')}>
      {nodes.map(([title],i)=><div key={i} className="ev-node">
        <button aria-pressed={point===i} aria-controls={id} onClick={()=>select(i)}>
          <span>{two(i+1)}</span>{title}
        </button>
      </div>)}
    </div>
    <div className="ev-step" aria-live="polite" id={id}><strong>{nodes[point][0]}</strong><span key={point}>{nodes[point][1]}</span></div>
  </figure>;
}

function MetricExplorer({data}){
  const {t}=useLanguage();
  const [index,change]=useState(0);
  const focused=data.metrics[index];
  return <div className="ev-explorer">
    <div className="ev-metric-list" role="group" aria-label={t('Evaluation criteria','评测指标')}>
      {data.metrics.map(({name,id},i)=><button key={id} aria-pressed={index===i} onClick={()=>change(i)}>
        <span>{id}</span><b>{name}</b>
      </button>)}
    </div>
    <div className="ev-insight" aria-live="polite" key={index}>
      <h3>{focused.name}</h3>
      <p>{focused.description}</p>
      <ul>{focused.checks.map((check,i)=><li key={i}>{check}</li>)}</ul>
    </div>
  </div>;
}

function ResponseLab({data}){
  const {t}=useLanguage();
  const [rating,select]=useState(2);
  const [name,criterion,reply,why]=data.grades[rating];
  return <figure className="ev-plate ev-replies">
    <figcaption>{t('Information richness','信息丰富度')}<span>{t('Illustrative answers','重构示例')}</span></figcaption>
    <blockquote>{data.question}</blockquote>
    <p>{data.facts}</p>
    <Choice label={t('Compare answers by score','按评分切换回答')} items={data.grades.map((_,i)=>t(i+' / 3',i+' 分'))} value={rating} set={select}/>
    <div className="ev-example" key={rating} aria-live="polite">
      <div><strong>{name}</strong><p>{criterion}</p></div>
      <div><q>{reply}</q><p>{why}</p></div>
    </div>
  </figure>;
}

const presets=[[2,2,2,4,3],[3,0,2,4,3],[2,1,0,4,3]];
function Scoring({data}){
  const {t}=useLanguage();
  const [mode,setMode]=useState(0);
  const [scores,setScores]=useState([2,2,2,2,3]);
  const weights=presets[mode], total=weights.reduce((a,b)=>a+b);
  const value=weights.reduce((sum,w,i)=>sum+w*scores[i],0)/total;
  return <figure className="ev-plate ev-scoring">
    <figcaption>{t('Weighted mean','加权评分')}<span>{t('Interactive example','交互试算')}</span></figcaption>
    <Choice label={t('Test conditions','测试条件')} items={t(['All five','No ambiguity','No noisy input'],['五维全选','无需澄清','无输入干扰'])} value={mode} set={setMode}/>
    <div className="ev-score-grid">
      <div>{weights.map((weight,i)=>{
        const metric=data.metrics[i];
        return <label key={metric.id} className={'ev-bar'+(weight?'':' is-na')}>
          <b title={metric.name}>{metric.id}</b>
          <span><i style={{width:(weight/total*100)+'%'}}/></span>
          <span>{weight?(weight*100/total).toFixed(1)+'%':'N/A'}</span>
          {weight?<select aria-label={metric.name} value={scores[i]} onChange={e=>setScores(scores.map((s,k)=>i===k?Number(e.target.value):s))}>
            {[0,1,2,3].map(s=><option key={s} value={s}>{s}</option>)}
          </select>:<span>—</span>}
        </label>
      })}</div>
      <div className="ev-score-result">
        <output aria-live="polite">{value.toFixed(2)}<small> / 3</small></output>
        <p>{t('Change a score to see the result. An untested skill has no weight. A failed check counts as zero.','修改各项分数即可试算。未考察的指标不计权重，已考察但失败的指标保留零分。')}</p>
      </div>
    </div>
  </figure>;
}

function ShoppingStory({data:d}) {
  const {t}=useLanguage();
  const [group,setGroup]=useState(0);
  return <>
    <Chapter n={1} name={t('Evaluation goals and workflow','评测目标与流程')}>
      <p>{d.framing}</p>
      <Flow label={t('Evaluation pipeline','评测流程')} nodes={d.pipeline}/>
      <Rows items={d.layers}/>
    </Chapter>
    <Chapter n={2} name={t('Building the shopping assistant test set','导购评测集设计')}>
      <p>{d.context}</p>
      <Choice label={t('Shopping assistant capabilities','购物助手的导购能力')} items={d.scenarios.map(s=>s.name+' ('+s.items.length+')')} value={group} set={setGroup}/>
      <div aria-live="polite"><Rows items={d.scenarios[group].items}/></div>
      <h3>{t('From a shopping scenario to a multi-turn test','从导购场景到多轮对话样本')}</h3>
      <p>{d.taskDesign}</p>
      <figure className="ev-plate ev-task">
        <figcaption>{t('Recommendation · Running shoes','决策建议 · 跑鞋推荐')}<span>{t('Reconstructed task','重构示例')}</span></figcaption>
        <dl>{d.sample.map(([k,v],i)=><div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </figure>
      <p className="ev-note">{d.stop}</p>
    </Chapter>
    <Chapter n={3} name={t('Five scoring criteria','五维评分标准')}>
      <p>{d.scoringIntro}</p>
      <MetricExplorer data={d}/>
      <h3>{t('Four rating levels for the same question','同一问题的四档评分示例')}</h3>
      <p>{t('Review the full conversation. A score of 0 means the requirement was missed, 1 means partly met, 2 means met and 3 means exceeded. Try comparing four answers to the same question.','通读整段对话，按每项预期分别判断。0 分为完全不符合，1 分为基本符合，2 分为完全符合，3 分为超出预期。下面用同一个问题比较四种回答。')}</p>
      <ResponseLab data={d}/>
      <p className="ev-note">{d.boundary}</p>
      <h3>{t('Task-specific weighting','不同任务的评分权重')}</h3>
      <p>{d.weights}</p>
      <Scoring data={d}/>
    </Chapter>
    <Chapter n={4} name={t('Strategy changes and online experiments','策略迭代与线上验证')}>
      <p>{d.sampling}</p>
      <Rows items={d.failures} labels={t(['Observed behavior','Possible cause','What to change'],['失败表现','可能原因','调整方向'])}/>
      <h3>{t('A/B test of stage-based guidance','分阶段引导的 A/B 实验')}</h3>
      <p>{t('I adapted the conversation to the stage of the purchase. While the shopper explores, ask about their constraints. On a product page, explain key features. As they decide, compare the shortlist. After purchase, switch to support.','我按用户的选购阶段调整了对话策略。探索时先问清需求，了解单品时解释关键参数，决策时围绕已有候选做取舍，购买后则停止推品，转向购后支持。')}</p>
      <Rows items={d.online}/>
      <p>{d.interpretation}</p>
      <Results label={t('Stage-based guidance · Relative lift','分阶段引导实验 · 相对提升')} items={[
        ['+4.47%',t('AI adoption rate','AI 采纳率')],['+44.85%',t('Product card impressions','助手内商品卡曝光量')]
      ]}/>
    </Chapter>
  </>
}

function Results({label,items}){
  return <figure className="ev-results">
    <figcaption>{label}</figcaption>
    <div>{items.map(([value,caption])=><div key={caption}><strong>{value}</strong>{caption}</div>)}</div>
  </figure>;
}

const stageIcons=[
  <><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></>,
  <path d="M12 4H4v16h16v-8M8 12l10-10 4 4-10 10-5 1 1-5Zm7-7 4 4"/>,
  <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 9h4m6 0h4m-14 4h4m6 0h4"/>,
  <path d="m12 2 8 3v6q0 6-8 11-8-5-8-11V5l8-3Zm-4 9 3 3 5-6"/>,
  <><ellipse cx="12" cy="6" rx="8.5" ry="3.5"/><path d="M3.5 6v12c0 4.6 17 4.6 17 0V6M3.5 12c0 4.6 17 4.6 17 0"/></>,
];
function PairedFlow({data}){
  const {t}=useLanguage();
  const [active,set]=useState(2);
  const title=t('Models, sources and quality checks','模型分工、资料来源与评测节点');
  return <figure className="ev-plate ev-paired">
    <figcaption>{title}<span>{t('Select a pair','点选节点')}</span></figcaption>
    <div role="group" aria-label={title}>
      {data.map(([step,check,,tool],i)=><div key={i} className="ev-node">
        <button aria-pressed={active===i} onClick={()=>set(i)}>
          <span>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{stageIcons[i]}</svg>
            {step}<small>{tool}</small>
          </span>
          <i aria-hidden="true"/><strong>{check}</strong>
        </button>
      </div>)}
    </div>
    <div className="ev-step" aria-live="polite"><strong>{data[active][1]}</strong><span key={active}>{data[active][2]}</span></div>
  </figure>
}

function KnowledgeStory({data:d}) {
  const {t}=useLanguage();
  return <>
    <Chapter n={1} name={t('Multi-model production workflow','多模型协作工作流')}>
      <p>{d.framing}</p>
      <PairedFlow data={d.stages}/>
      <Rows items={d.levels}/>
    </Chapter>
    <Chapter n={2} name={t('Literature search and evidence selection','文献检索与证据筛选')}>
      <p>{d.retrieval}</p>
      <Rows items={d.sources}/>
      <p className="ev-note">{d.checks}</p>
    </Chapter>
    <Chapter n={3} name={t('Quality standards and evaluation dataset','知识卡片质量标准与评测集')}>
      <p>{d.dataset}</p>
      <Rows items={d.failures} labels={t(['Issue','Where to look'],['问题','优先排查'])}/>
      <Flow label={t('Review and revision','人工校验与策略迭代')} nodes={d.pipeline}/>
      <Results label={t('Batch production','批量生产')} items={[
        ['97.8%',t('Knowledge cards that passed ingestion checks','知识卡片入库合格率')]
      ]}/>
    </Chapter>
    <Chapter n={4} name={t('A review process for knowledge cards','知识卡片入库评审方案')}>
      <div className="ev-divider"><span>{t('Independent design study','独立设计提案')}</span>
        <p>{d.proposal}</p>
      </div>
      <h3>{t('Check each claim against the source','逐条核对结论与原文')}</h3>
      <KnowledgeAssessment data={d} mode="evidence"/>
      <h3>{t('Score the card and decide whether to accept it','整卡评分与入库判断')}</h3>
      <KnowledgeAssessment data={d} mode="review"/>
      <h3>{t('Reviewer calibration and regression testing','评分校准与回归测试')}</h3>
      <p>{d.validation}</p><Rows items={d.monitor}/>
    </Chapter>
  </>
}

export function EvaluationStory({project}){
  const {language,t}=useLanguage();
  const article=useRef(null);
  const shopping=project.evaluation==='shopping';
  const data=(shopping?shoppingEvaluation:knowledgeEvaluation)[language];
  const jump=(number)=>{
    const heading=article.current.querySelector('[data-chapter="'+number+'"] h2');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  const shortcuts=shopping?t(['Workflow','Test set','Scoring','Results'],['评测流程','评测集','五维评分','线上验证']):
    t(['Workflow','Sources','Standards','Review'],['生产流程','文献筛选','质量标准','评审方案']);
  return <article ref={article} className={'ev-study ev-'+project.evaluation}>
    <header className="project-intro ev-hero">
      <div className="project-intro-meta"><span>{project.number} / {project.category}</span><span>{project.dates}</span></div>
      <div className="ev-lead">
        <div><h1>{project.title}</h1>{data.intro&&<p className="project-intro-overview">{data.intro}</p>}</div>
        {!shopping && <div className="ev-illustration" aria-hidden="true"><EvaluationIllustration/></div>}
      </div>
      <dl><div><dt>{project.role}</dt><dd>{data.role}</dd></div><div><dt>{t('Outcome','核心成果')}</dt><dd>{data.outcome}</dd></div></dl>
      <nav aria-label={t('Jump to a section','跳转到章节')}>{shortcuts.map((title,i)=><button key={i} onClick={()=>jump(i+1)}>{title}<svg aria-hidden="true" viewBox="0 0 12 12" stroke="currentColor" fill="none"><path d="M6 1v9M2 6l4 4 4-4"/></svg></button>)}</nav>
    </header>
    {shopping?<ShoppingStory data={data}/>:<KnowledgeStory data={data}/>}
  </article>
}
