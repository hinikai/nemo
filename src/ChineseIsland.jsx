import React, { useState } from 'react';
import lessons from './chinese-data.json';

const storageKey = 'chinese-progress-v2';
function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(stored) ? stored.filter(value => typeof value === 'string') : [];
  } catch { return []; }
}

export default function ChineseIsland() {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState(1);
  const [lessonId, setLessonId] = useState(lessons[0].id);
  const [done, setDone] = useState(readProgress);
  const [practice, setPractice] = useState(false);
  const [revealed, setRevealed] = useState([]);
  const [storageError, setStorageError] = useState(false);
  const unitLessons = lessons.filter(lesson => lesson.unit === unit);
  const current = lessons.find(lesson => lesson.id === lessonId);
  const completed = lessons.flatMap(lesson => lesson.cards.map(card => `${lesson.id}-${card.char}`)).filter(key => done.includes(key)).length;

  function selectLesson(id) {
    setLessonId(id);
    setRevealed([]);
  }
  function selectUnit(number) {
    setUnit(number);
    selectLesson(lessons.find(lesson => lesson.unit === number).id);
  }
  function toggle(key) {
    const next = done.includes(key) ? done.filter(value => value !== key) : [...done, key];
    setDone(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
    } catch { setStorageError(true); }
  }

  return <section className="chinese-island">
    <div className="eyebrow">读一读 · 写一写 · 想一想</div>
    <h1>语文小岛 <span aria-hidden="true">🌿</span></h1>
    <p>把一个个汉字，种成自己的小花园。</p>
    <button className="chinese-project" onClick={() => setOpen(!open)} aria-expanded={open}>
      <small>2027 年春季 · 二年级下册</small>
      <h2>寒假字词句练习 {open ? '−' : '↗'}</h2>
      <p>看字理，积累词语，再读一句有想象的话。</p>
      <b>8 个单元 · 250 个会写字 · 已复习 {completed} / 250</b>
    </button>
    {open && <>
      <div className="chinese-notice">
        <p>依据目前查得的人教统编版修订教材及配套写字表编排，供 2027 年春季预习复习使用。2027 年实际印次仍以孩子课本为准。</p>
        <p>若印次不同，以书后《写字表》为准，替换对应课的字，练习方法不变。“记字提示”帮助记忆字形。例句均为自编。</p>
        <details><summary>教材与字表来源</summary>
          <p>配套教材写字表见书内第 117—119 页。“课内用法”保留原文中的词或短语，单字用法直接列出。</p>
          <a href="https://www.leuvenchineseschool.org/review/tables/?book=lower&table=write" target="_blank" rel="noreferrer">逐课写字表</a>
          {' · '}<a href="https://www.leuvenchineseschool.org/downloads/grade2-lower-textbook.pdf" target="_blank" rel="noreferrer">配套教材 PDF</a>
        </details>
      </div>
      <nav className="chinese-units" aria-label="选择单元">
        {Array.from({ length: 8 }, (_, index) => <button key={index} aria-pressed={unit === index + 1} onClick={() => selectUnit(index + 1)}>第{index + 1}单元</button>)}
      </nav>
      <div className="chinese-workspace">
        <nav className="chinese-lessons" aria-label="选择课次">
          {unitLessons.map(lesson => <button key={lesson.id} aria-current={lesson.id === lessonId ? 'page' : undefined} onClick={() => selectLesson(lesson.id)}>
            <span>{lesson.title}</span><small>{lesson.cards.length} 字 · 已复习 {lesson.cards.filter(card => done.includes(`${lesson.id}-${card.char}`)).length}</small>
          </button>)}
        </nav>
        <div className="chinese-lesson-content">
          <div className="chinese-lesson-heading"><h2>{current.title}</h2><label><input type="checkbox" checked={practice} onChange={event => { setPractice(event.target.checked); setRevealed([]); }} />先想一想，再看答案</label></div>
          <p>读字 → 说两个词 → 读例句 → 自己写一句。每天复习一课，也可以慢慢来。</p>
          {storageError && <p role="status">浏览器暂时无法保存进度，本次打开期间仍可继续练习。</p>}
          <div className="character-grid">
            {current.cards.map(card => {
              const key = `${current.id}-${card.char}`;
              const visible = !practice || revealed.includes(key);
              return <article key={key}>
                <div className="character-top"><div><small className="character-pinyin">{card.pinyin}</small><strong>{card.char}</strong></div><button aria-pressed={done.includes(key)} onClick={() => toggle(key)}>{done.includes(key) ? '✓ 已复习' : '标记复习'}</button></div>
                {visible ? <>
                  <p className="character-reason">{card.reason.startsWith('记字提示') ? card.reason : `字理　${card.reason}`}</p>
                  <h3>{card.words.join(' · ')}</h3>
                  <p className="lesson-words">课内用法　{card.lessonWords.join('、')}</p>
                  {card.idiom && <p>成语　{card.idiom}</p>}
                  <blockquote>{card.sentence}</blockquote>
                  <small>自编例句 · {card.rhetoric}</small>
                </> : <div className="character-prompt"><p>这个字能组哪些词？<br />试着用一个词说一句话。</p><button onClick={() => setRevealed([...revealed, key])}>看看答案</button></div>}
              </article>;
            })}
          </div>
          <div className="chinese-lesson-pagination">
            <button disabled={lessons.indexOf(current) === 0} onClick={() => { const next = lessons[lessons.indexOf(current) - 1]; setUnit(next.unit); selectLesson(next.id); }}>← 上一课</button>
            <span>{lessons.indexOf(current) + 1} / {lessons.length}</span>
            <button disabled={lessons.indexOf(current) === lessons.length - 1} onClick={() => { const next = lessons[lessons.indexOf(current) + 1]; setUnit(next.unit); selectLesson(next.id); }}>下一课 →</button>
          </div>
        </div>
      </div>
    </>}
  </section>;
}
