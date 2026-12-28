import { useState } from 'react';
import { useLanguage } from './i18n.jsx';

function Evidence({data}){
  const {t}=useLanguage();
  const [selected,choose]=useState(1);
  const [,verdict,why,action,lines]=data.claims[selected];
  return <>
    <p>{data.evidenceIntro}</p>
    <figure className="ev-plate ev-evidence">
      <figcaption>{t('Five versions of one claim','同一结论的五种写法')}<span>{t('Fictional source','虚构教学材料')}</span></figcaption>
      <div className="ev-compare">
        <div className="ev-claims" role="group" aria-label={t('Select a claim','选择待核验的结论')}>
          {data.claims.map(([claim],i)=><button key={i} onClick={()=>choose(i)} aria-pressed={i===selected}>
            <b>{String.fromCharCode(65+i)}</b><span>{claim}</span>
          </button>)}
        </div>
        <div className="ev-document">
          <small>{t('Source passage','原文摘录')}</small>
          <p>{data.extract.map((sentence,index)=><mark key={index} className={lines.includes(index)?'is-cited':''}>{sentence} </mark>)}</p>
          <div key={selected} className="ev-judgment" aria-live="polite">
            <strong>{verdict}</strong>
            <p>{why}</p>
            <p>{action}</p>
          </div>
        </div>
      </div>
    </figure>
    <p className="ev-note">{t('Missing support and a direct contradiction require different fixes. If the source is silent, look for more evidence. If it says the opposite, correct the claim. If the citation opens another chapter, repair the link and recheck the passage.','文献没提到，需要补证据。原文明明写了相反的结果，需要改结论。引用正确却跳错页，则应修复链接并复核落点。这三类问题不能都归到模型生成上。')}</p>
  </>;
}

const drafts=[[1,1,2,2,null],[3,3,2,3,null]];
function Review({data}){
  const {t}=useLanguage();
  const [version,setVersion]=useState(0);
  const [scores,update]=useState(drafts[0]);
  const preview=index=>{setVersion(index);update(drafts[index])};
  const failed=scores.some(s=>s===0);
  const todo=data.rubric.filter((_,i)=>scores[i]!=null && scores[i]<2);
  const verdict=failed?t('Hold for review','暂停入库，人工复核'):todo.length?t('Revise and recheck','修改后复核'):t('Eligible for ingestion','符合入库条件');
  const edit=(i,v)=>update(prev=>prev.map((s,k)=>i===k?v:s));
  const levels=t(['Critical error','Needs revision','Meets the brief','Adds value'],['严重错误','需要修订','满足要求','提供额外价值']);
  return <>
    <p>{data.reviewIntro}</p>
    <figure className="ev-plate ev-review">
      <figcaption>{t('Proposed rubric','方案试评')}<span className="ev-status" data-status={failed?'hold':todo.length?'revise':'pass'}>{verdict}</span></figcaption>
      <div className="ev-version">
        <p aria-live="polite">{version===0 ? data.claims[1][0] : t(
          'In this group of medical students, the self-testing group scored higher on the seven-day test. No later assessment was conducted, so the study cannot establish a three-month benefit.',
          '在这批医学生中，自测组七天后的测验均分高于重读组。研究没有后续随访，无法判断三个月后是否仍有优势。'
        )}</p>
        <small>{version===0?t('Citation opens the chapter.','引文定位到章节。'):t('Each statement links to its source passage.','两处判断分别定位到对应原句。')}</small>
        <div className="ev-presets">
          <button aria-pressed={version===0} onClick={()=>preview(0)}>{t('Original draft','初稿评分')}</button>
          <button aria-pressed={version===1} onClick={()=>preview(1)}>{t('Revised card','修订稿评分')}</button>
        </div>
      </div>
      <div className="ev-legend">{levels.map((value,i)=><span key={value}><b>{i}</b> {value}</span>)}</div>
      {data.rubric.map(([name,...items],i)=><div key={i} className="ev-criterion">
        <div><strong>{name}</strong>
          <span role="group" aria-label={name}>
            {items.map((desc,v)=><button key={v} onClick={()=>edit(i,v)} aria-pressed={scores[i]===v} aria-label={v+' · '+levels[v]} title={desc}>{v}</button>)}
            {i===4&&<button aria-pressed={scores[i]==null} aria-label={t('No figure required','不要求配图')} onClick={()=>edit(i,null)}>N/A</button>}
          </span>
        </div>
        <p aria-live="polite">{items[scores[i]]??t('The brief calls for text only. Leave this check out.','样本只要求文字，配图不纳入评审。')}</p>
      </div>)}
      <div className="ev-decision" data-status={failed?'hold':todo.length?'revise':'pass'} aria-live="polite">
        <strong>{verdict}</strong>
        <p>{todo.length?t('Revisit ','待处理项包括')+todo.map(([key])=>key).join(t(', ','、')):t('All applicable criteria reached 2 or higher.','所有适用维度均达到 2 分。')}</p>
      </div>
    </figure>
    <p className="ev-note">{t('Each applicable check needs at least 2. A zero puts the card on hold for manual review. A 1 requires revision. A high score elsewhere cannot offset an unsupported claim.','每个适用维度都要达到 2 分。出现 0 分就暂停入库并交给人工复核，出现 1 分则需修订后再核验。其他维度的高分不能抵消证据上的缺口。')}</p>
    <details className="ev-all"><summary>{t('Read the full scoring rubric','查看五个维度的完整评分标准')}</summary>
      {data.rubric.map(([name,...items])=><div key={name}><h3>{name}</h3>
        <ol start="0">{items.map((item,i)=><li key={i}>{item}</li>)}</ol></div>)}
    </details>
  </>
}

export function KnowledgeAssessment({mode,data}){
  return mode==='evidence'?<Evidence data={data}/>:<Review data={data}/>;
}
