// @refresh reset
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import ChineseIsland from "./ChineseIsland";

const games = [
  {
    id: "air",
    name: "防空炮手",
    description: "左右移动炮台，发射导弹击落飞机。",
    tag: "动作射击"
  },
  {
    id: "melon",
    name: "鸽子吃西瓜",
    description: "吃好西瓜加分，碰到坏西瓜扣分，超过 100 分获胜。",
    tag: "反应收集"
  },
  {
    id: "mine",
    name: "小明踩地雷",
    description: "控制小明从起点走到终点，10 分开始，踩雷扣 1 分。",
    tag: "路线冒险"
  },
  {
    id: "baseball",
    name: "动物打棒球",
    description: "调整球棒方向，把棒球精准打到目标位置。",
    tag: "方向击球"
  },
  {
    id: "rabbit",
    name: "兔子走迷宫",
    description: "控制兔子穿过岔路和死路，找到胡萝卜出口。",
    tag: "迷宫冒险"
  },
  {
    id: "chase",
    name: "猫和老鼠追逐比赛",
    description: "控制老鼠躲开猫和陷阱，冲到终点拿旗子。",
    tag: "追逐竞速"
  },
  {
    id: "hide",
    name: "公园捉迷藏",
    description: "黑屏倒计时后，在一分钟内找到藏起来的小动物。",
    tag: "探索寻找"
  },
  {
    id: "ring",
    name: "套圈游戏",
    description: "瞄准地上的水果和障碍物，10 个圈圈里套中 5 个西瓜就获胜。",
    tag: "瞄准投掷"
  }
];

const gameIcons = {
  air: "✈",
  melon: "🍉",
  mine: "💣",
  baseball: "⚾",
  rabbit: "🐰",
  chase: "🐭",
  hide: "🦊",
  ring: "⭕"
};

const MINE_ROWS = 9;
const MINE_COLS = 12;
const MINE_START = { row: 8, col: 0 };
const MINE_GOAL = { row: 0, col: 11 };
const BASEBALL_PITCHES = 5;
const BASEBALL_WIN_SCORE = 3;
const BASEBALL_HIT_MIN = 0.46;
const BASEBALL_HIT_MAX = 0.99;
const RABBIT_ROWS = 11;
const RABBIT_COLS = 13;
const RABBIT_START = { row: 1, col: 1 };
const CHASE_ROWS = 9;
const CHASE_COLS = 13;
const CHASE_START = { row: 4, col: 1 };
const CHASE_CAT_START = { row: 4, col: 11 };
const CHASE_FINISH = { row: 4, col: 12 };
const CHASE_WALLS = new Set(["1:4", "1:8", "2:2", "2:4", "2:8", "2:10", "3:6", "4:6", "5:6", "6:2", "6:4", "6:8", "6:10", "7:4", "7:8"]);
const CHASE_TRAPS = new Set(["1:6", "2:6", "3:3", "5:3", "5:9", "7:6"]);
const BASEBALL_DIRECTIONS = [
  { id: "up", label: "上方", button: "上", symbol: "↑", x: 50, y: 15 },
  { id: "left", label: "左方", button: "左", symbol: "←", x: 16, y: 52 },
  { id: "right", label: "右方", button: "右", symbol: "→", x: 84, y: 52 },
  { id: "down", label: "下方", button: "下", symbol: "↓", x: 50, y: 88 }
];
const BASEBALL_DROP_POSITION = { x: 51, y: 75 };

function App() {
  const [activeGame, setActiveGame] = useState("home");
  const currentGame = games.find((game) => game.id === activeGame);

  return (
    <main className={`app ${["home", "english", "chinese", "manager"].includes(activeGame) ? "world" : ""}`}>
      <header className="world-header">
        <button className="brand" onClick={() => setActiveGame("home")}>✦ NEMO 的世界 <small>STAY CURIOUS, LITTLE EXPLORER</small></button>
        <nav>{[["home","我的世界"],["manager","游戏乐园"],["english","英语小岛"],["chinese","语文小岛"]].map(([id,label]) => <button className={activeGame === id ? "active" : ""} key={id} onClick={() => setActiveGame(id)}>{label}</button>)}</nav>
        <span className="profile">🧑🏻‍🚀 NEMO · 7 岁半</span>
      </header>
      {activeGame === "home" && <section className="world-home"><div className="hero"><div><div className="eyebrow">HELLO, LITTLE EXPLORER!</div><h1>世界很大，<br/>从好奇心出发 <em>✦</em></h1><p>嗨，NEMO！欢迎来到你的小小宇宙。<br/>玩一场游戏，学一个单词，每天发现一点新奇。</p><button onClick={() => setActiveGame("english")}>开启今天的探索 ↗</button><small>为 7 岁半的你，装下无限可能。</small></div><div className="universe" aria-hidden="true"><span className="floating f1">Aa</span><div className="little-planet">🌱<strong>NEMO</strong><small>好奇心正在生长</small></div><span className="floating f2">🎮</span><span className="spark">✧</span></div></div><div className="section-heading"><h2>今天，想去哪儿？</h2><span>每天都有新发现</span></div><div className="world-modules"><button className="module play-module" onClick={() => setActiveGame("manager")}><span>🎮</span><small>PLAY & DISCOVER / 01</small><h2>游戏乐园 ↗</h2><p>在挑战里动动脑，在冒险里长大。</p><b>8 个小游戏 · 随时出发</b></button><button className="module learn-module" onClick={() => setActiveGame("english")}><span>🏝️</span><small>LEARN & GROW / 02</small><h2>英语小岛 ↗</h2><p>听一听，说一说，和世界打个招呼。</p><b>3 个主题 · 收集你的新单词</b></button><button className="module learn-module" onClick={() => setActiveGame("chinese")}><span>🌿</span><h2>语文小岛 ↗</h2><p>读字词，写短句，让想象发芽。</p><b>寒假字词句练习</b></button></div><div className="world-note">☀ <div><strong>小小探索，也值得庆祝</strong><p>不用着急，每天认识一点点，世界就会变大一点点。</p></div><span>✿</span></div><footer>NEMO’S WORLD <span>保持好奇，慢慢长大。</span></footer></section>}
      {activeGame === "english" && <EnglishIsland />}
      {activeGame === "chinese" && <ChineseIsland />}
      {currentGame && <div className="game-return"><button onClick={() => setActiveGame("manager")}>← 返回游戏乐园</button><strong>{currentGame.name}</strong></div>}

      {activeGame === "manager" && <GameManager onSelect={setActiveGame} />}
      {activeGame === "air" && <AirDefenseGame />}
      {activeGame === "melon" && <MelonPigeonGame />}
      {activeGame === "mine" && <MineMingGame />}
      {activeGame === "baseball" && <AnimalBaseballGame />}
      {activeGame === "rabbit" && <RabbitMazeGame />}
      {activeGame === "chase" && <CatMouseChaseGame />}
      {activeGame === "hide" && <HideAndSeekGame />}
      {activeGame === "ring" && <RingTossGame />}
    </main>
  );
}


const themes = [
  {name:"动物朋友", icon:"🐻", words:[["cat","猫","🐱"],["dog","狗","🐶"],["rabbit","兔子","🐰"],["bird","鸟","🐦"],["bear","熊","🐻"],["fish","鱼","🐟"]]},
  {name:"水果派对", icon:"🍓", words:[["apple","苹果","🍎"],["banana","香蕉","🍌"],["orange","橙子","🍊"],["grape","葡萄","🍇"],["watermelon","西瓜","🍉"],["strawberry","草莓","🍓"]]},
  {name:"奇妙自然", icon:"🌻", words:[["sun","太阳","☀️"],["moon","月亮","🌙"],["star","星星","⭐"],["tree","树","🌳"],["flower","花","🌻"],["rainbow","彩虹","🌈"]]}
];
function EnglishIsland() {
 const [theme,setTheme]=useState(0), [index,setIndex]=useState(0), [quiz,setQuiz]=useState(false), [flipped,setFlipped]=useState(false), [answer,setAnswer]=useState(null), [message,setMessage]=useState("");
 const [learned,setLearned]=useState(()=>{try {const value=JSON.parse(localStorage.getItem("nemo-words")||"[]");return Array.isArray(value)?value:[];}catch{return [];}});
 const words=themes[theme].words, word=words[index];
 function remember(){const next=[...new Set([...learned,word[0]])];setLearned(next);try{localStorage.setItem("nemo-words",JSON.stringify(next));}catch{}}
 function speak(){if(!window.speechSynthesis){setMessage("浏览器暂不支持朗读，试试自己大声读一读。");return;}window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(word[0]);speech.lang="en-US";speech.rate=.75;speech.onerror=()=>setMessage("朗读暂时不可用，请检查设备语音设置。");window.speechSynthesis.speak(speech);}
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
 function reset(){setAnswer(null);setFlipped(false);setMessage("");window.speechSynthesis?.cancel();}
 return <section className="english-island"><div className="eyebrow">ENGLISH ISLAND</div><h1>英语小岛 🏝️</h1><p>每天几个新朋友，让英语变得好玩。先听一听，再大声读出来！</p><div className="english-layout"><aside><h3>选择探索主题</h3>{themes.map((t,i)=><button key={t.name} className={theme===i?"active":""} onClick={()=>{setTheme(i);setIndex(0);reset();}}>{t.icon} {t.name}<small>{t.words.filter(w=>learned.includes(w[0])).length} / 6</small></button>)}<div className="pocket">✦ 我的单词口袋<strong>{learned.length}<small> / 18</small></strong><p>每一个新单词，都是一份成长。</p></div></aside><article className="lesson"><div className="lesson-top"><div>{[false,true].map(mode=><button key={String(mode)} className={quiz===mode?"active":""} onClick={()=>{setQuiz(mode);reset();}}>{mode?"小小挑战":"认识单词"}</button>)}</div><span>{index+1} / 6</span></div><div className="word-emoji">{word[2]}</div>{quiz?<><h2>它的英文名字是？</h2><div className="quiz-options">{words.map(w=><button key={w[0]} disabled={answer===word[0]} className={answer===w[0]?(answer===word[0]?"correct":"incorrect"):""} onClick={()=>{setAnswer(w[0]);if(w[0]===word[0])remember();}}>{w[0]}</button>)}</div><p role="status">{answer?(answer===word[0]?"答对啦！又认识一个新朋友 ✨":"再想想，你可以的！"):"看图片，选出正确的单词。"}</p></>:<><h2 className="word">{word[0]}</h2><button className="translation" onClick={()=>setFlipped(!flipped)}>{flipped?word[1]:"点一下，看看中文意思"}</button><button className="listen" onClick={speak}>♫ 听听怎么读</button><p role="status">{message||"听一遍，再跟着读一遍吧。"}</p></>}<div className="lesson-actions">{!quiz&&<button onClick={()=>{remember();setFlipped(true);}}>{learned.includes(word[0])?"✓ 已放进单词口袋":"☆ 我认识啦"}</button>}<button onClick={()=>{setIndex((index+1)%6);reset();}}>{index===5?"再来一轮":"下一个朋友"} →</button></div><div className="word-progress">{words.map(w=><span key={w[0]} className={learned.includes(w[0])?"done":""}/>)}</div></article></div></section>;
}

function GameManager({ onSelect }) {
  return (
    <section className="manager">
      <div className="manager-title">
        <h1>游戏乐园</h1>
        <p>挑一个喜欢的游戏，让好奇心和想象力一起出发。</p>
      </div>
      <div className="game-grid">
        {games.map((game) => (
          <article className="game-card" key={game.id}>
            <div className={`game-art game-art-${game.id}`} aria-hidden="true">
              {gameIcons[game.id]}
            </div>
            <div>
              <span className="tag">{game.tag}</span>
              <h2>{game.name}</h2>
              <p>{game.description}</p>
            </div>
            <button onClick={() => onSelect(game.id)}>开始</button>
          </article>
        ))}
      </div>
    </section>
  );
}

function AirDefenseGame() {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const keysRef = useRef(new Set());
  const stateRef = useRef(null);
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1, phase: "ready" });

  function holdKey(key) {
    return {
      onPointerDown: (event) => {
        event.preventDefault();
        keysRef.current.add(key);
      },
      onPointerUp: (event) => {
        event.preventDefault();
        keysRef.current.delete(key);
      },
      onPointerCancel: () => keysRef.current.delete(key),
      onPointerLeave: () => keysRef.current.delete(key)
    };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(rect.width * ratio);
      canvas.height = Math.floor(rect.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const state = stateRef.current;
      if (state) {
        state.width = rect.width;
        state.height = rect.height;
        state.cannon.y = rect.height - 58;
      }
      draw();
    }

    function reset() {
      const rect = canvas.getBoundingClientRect();
      stateRef.current = {
        width: rect.width,
        height: rect.height,
        cannon: { x: rect.width / 2, y: rect.height - 58, width: 76, speed: 430 },
        missiles: [],
        planes: [],
        sparks: [],
        score: 0,
        lives: 3,
        level: 1,
        lastShot: -999,
        spawn: 0,
        last: performance.now(),
        phase: "ready"
      };
      setHud({ score: 0, lives: 3, level: 1, phase: "ready" });
      draw();
    }

    function start() {
      reset();
      stateRef.current.phase = "playing";
      setHud({ score: 0, lives: 3, level: 1, phase: "playing" });
      stateRef.current.last = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    }

    function fire(now) {
      const state = stateRef.current;
      if (!state || state.phase !== "playing" || now - state.lastShot < 180) return;
      state.lastShot = now;
      state.missiles.push({ x: state.cannon.x, y: state.cannon.y - 34, speed: 630 });
    }

    function boom(x, y, color, count = 14) {
      const state = stateRef.current;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 170;
        state.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.55,
          color
        });
      }
    }

    function spawnPlane() {
      const state = stateRef.current;
      const size = 42 + Math.random() * 26;
      state.planes.push({
        x: size + Math.random() * (state.width - size * 2),
        y: -size,
        w: size * 1.35,
        h: size,
        speed: 90 + state.level * 20 + Math.random() * 40,
        wave: Math.random() * 2 + 0.5
      });
    }

    function update(dt, now) {
      const state = stateRef.current;
      const keys = keysRef.current;
      if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) state.cannon.x -= state.cannon.speed * dt;
      if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) state.cannon.x += state.cannon.speed * dt;
      if (keys.has(" ") || keys.has("ArrowUp") || keys.has("w") || keys.has("W")) fire(now);

      state.cannon.x = clamp(state.cannon.x, state.cannon.width / 2, state.width - state.cannon.width / 2);
      state.level = Math.floor(state.score / 120) + 1;
      state.spawn -= dt;
      if (state.spawn <= 0) {
        spawnPlane();
        state.spawn = Math.max(0.34, 1.08 - state.level * 0.08);
      }

      state.missiles.forEach((m) => (m.y -= m.speed * dt));
      state.planes.forEach((p) => {
        p.y += p.speed * dt;
        p.x += Math.sin(now / 360 + p.y / 40) * p.wave;
      });
      state.sparks.forEach((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 190 * dt;
        s.life -= dt;
      });

      state.missiles = state.missiles.filter((m) => m.y > -30);
      state.sparks = state.sparks.filter((s) => s.life > 0);

      for (let i = state.planes.length - 1; i >= 0; i -= 1) {
        const plane = state.planes[i];
        if (plane.y - plane.h / 2 > state.height) {
          state.planes.splice(i, 1);
          state.lives -= 1;
          boom(plane.x, state.height - 22, "#ff5f56", 10);
          if (state.lives <= 0) state.phase = "over";
        }
      }

      for (let i = state.planes.length - 1; i >= 0; i -= 1) {
        const plane = state.planes[i];
        for (let j = state.missiles.length - 1; j >= 0; j -= 1) {
          const missile = state.missiles[j];
          if (missile.x > plane.x - plane.w / 2 && missile.x < plane.x + plane.w / 2 && missile.y > plane.y - plane.h / 2 && missile.y < plane.y + plane.h / 2) {
            state.planes.splice(i, 1);
            state.missiles.splice(j, 1);
            state.score += 10;
            boom(plane.x, plane.y, "#ffcc4d", 22);
            break;
          }
        }
      }

      setHud({ score: state.score, lives: state.lives, level: state.level, phase: state.phase });
    }

    function drawPlane(plane) {
      ctx.save();
      ctx.translate(plane.x, plane.y);
      ctx.fillStyle = "#e8eef8";
      ctx.beginPath();
      ctx.moveTo(0, -plane.h / 2);
      ctx.lineTo(plane.w / 2, plane.h * 0.18);
      ctx.lineTo(plane.w * 0.12, plane.h * 0.12);
      ctx.lineTo(0, plane.h * 0.38);
      ctx.lineTo(-plane.w * 0.12, plane.h * 0.12);
      ctx.lineTo(-plane.w / 2, plane.h * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#50637a";
      ctx.fillRect(-7, -plane.h * 0.25, 14, plane.h * 0.45);
      ctx.restore();
    }

    function draw() {
      const state = stateRef.current;
      if (!state) return;
      ctx.clearRect(0, 0, state.width, state.height);
      const bg = ctx.createLinearGradient(0, 0, 0, state.height);
      bg.addColorStop(0, "#081326");
      bg.addColorStop(0.65, "#102337");
      bg.addColorStop(1, "#1b2a22");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, state.width, state.height);

      ctx.fillStyle = "rgba(255,255,255,.65)";
      for (let i = 0; i < 80; i += 1) {
        const x = (i * 113) % state.width;
        const y = (i * 79 + performance.now() * 0.02) % state.height;
        ctx.fillRect(x, y, 2, 2);
      }

      state.missiles.forEach((m) => {
        ctx.fillStyle = "#ffcc4d";
        ctx.fillRect(m.x - 3, m.y + 10, 6, 26);
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.roundRect(m.x - 4, m.y - 9, 8, 28, 4);
        ctx.fill();
      });
      state.planes.forEach(drawPlane);
      state.sparks.forEach((s) => {
        ctx.globalAlpha = Math.max(0, s.life / 0.55);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(state.cannon.x, state.cannon.y);
      ctx.fillStyle = "#39485b";
      ctx.beginPath();
      ctx.roundRect(-38, 0, 76, 34, 7);
      ctx.fill();
      ctx.fillStyle = "#6e819a";
      ctx.beginPath();
      ctx.roundRect(-10, -42, 20, 50, 6);
      ctx.fill();
      ctx.fillStyle = "#ffcc4d";
      ctx.beginPath();
      ctx.arc(0, 15, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function loop(now) {
      const state = stateRef.current;
      if (!state || state.phase !== "playing") {
        draw();
        return;
      }
      const dt = Math.min(0.033, (now - state.last) / 1000);
      state.last = now;
      update(dt, now);
      draw();
      rafRef.current = requestAnimationFrame(loop);
    }

    function onKeyDown(event) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "a", "A", "d", "D", "w", "W"].includes(event.key)) event.preventDefault();
      if ((event.key === "Enter" || event.key === " ") && stateRef.current?.phase !== "playing") start();
      keysRef.current.add(event.key);
    }

    function onKeyUp(event) {
      keysRef.current.delete(event.key);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    resize();
    reset();

    canvas.startAirGame = start;
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <section className="playfield">
      <GameHud items={[["分数", hud.score], ["生命", hud.lives], ["等级", hud.level]]} />
      <canvas ref={canvasRef} className="game-canvas" />
      {hud.phase !== "playing" && (
        <div className="overlay">
          <div className="dialog">
            <h1>{hud.phase === "over" ? "游戏结束" : "防空炮手"}</h1>
            <p>{hud.phase === "over" ? `最终得分 ${hud.score}` : "方向键或 A/D 移动，空格或上箭头发射导弹。"}</p>
            <button onClick={() => canvasRef.current.startAirGame()}>{hud.phase === "over" ? "再玩一次" : "开始游戏"}</button>
          </div>
        </div>
      )}
      <div className="air-controls">
        <button {...holdKey("ArrowLeft")}>左</button>
        <button {...holdKey("ArrowRight")}>右</button>
        <button className="fire-button" {...holdKey(" ")}>发射</button>
      </div>
    </section>
  );
}

function MelonPigeonGame() {
  const [score, setScore] = useState(10);
  const [phase, setPhase] = useState("playing");
  const [pigeon, setPigeon] = useState({ x: 48, y: 48 });
  const [melons, setMelons] = useState(() => createMelons());
  const [pecking, setPecking] = useState(false);
  const peckTimerRef = useRef(0);

  const message = useMemo(() => {
    if (phase === "win") return "你赢了";
    if (phase === "lose") return "分数太低了";
    return "移动到西瓜旁边，按空格啄一下再吃。";
  }, [phase]);

  useEffect(() => {
    function onKeyDown(event) {
      if (phase !== "playing") return;
      const step = 7;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "a", "A", "d", "D", "w", "W", "s", "S"].includes(event.key)) {
        event.preventDefault();
      }
      if (event.key === " ") {
        peck();
        return;
      }
      setPigeon((current) => {
        let next = { ...current };
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") next.x -= step;
        if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") next.x += step;
        if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") next.y -= step;
        if (event.key === "ArrowDown" || event.key === "s" || event.key === "S") next.y += step;
        next.x = clamp(next.x, 4, 92);
        next.y = clamp(next.y, 8, 88);
        return next;
      });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, pigeon, melons, score]);

  useEffect(() => {
    return () => window.clearTimeout(peckTimerRef.current);
  }, []);

  function reset() {
    setScore(10);
    setPhase("playing");
    setPigeon({ x: 48, y: 48 });
    setMelons(createMelons());
    setPecking(false);
  }

  function moveBy(dx, dy) {
    if (phase !== "playing") return;
    setPigeon((current) => ({
      x: clamp(current.x + dx, 4, 92),
      y: clamp(current.y + dy, 8, 88)
    }));
  }

  function peck() {
    if (phase !== "playing") return;
    setPecking(true);
    window.clearTimeout(peckTimerRef.current);
    peckTimerRef.current = window.setTimeout(() => setPecking(false), 180);

    const eaten = melons.find((melon) => distance(pigeon, melon) < 7);
    if (!eaten) return;

    const nextScore = score + (eaten.good ? 10 : -10);
    setScore(nextScore);
    setMelons((current) => current.filter((melon) => melon.id !== eaten.id));
    if (nextScore > 100) setPhase("win");
    if (nextScore <= 0) setPhase("lose");
  }

  return (
    <section className="playfield melon-field">
      <GameHud items={[["分数", score], ["目标", "> 100"], ["状态", message]]} />
      <div className="melon-board">
        {melons.map((melon) => (
          <button
            className={`melon ${melon.good ? "good" : "bad"}`}
            key={melon.id}
            style={{ left: `${melon.x}%`, top: `${melon.y}%` }}
            onClick={() => setPigeon({ x: melon.x, y: melon.y })}
            aria-label={melon.good ? "好西瓜" : "坏西瓜"}
          >
            <span>🍉</span>
          </button>
        ))}
        <div className={`pigeon ${pecking ? "pecking" : ""}`} style={{ left: `${pigeon.x}%`, top: `${pigeon.y}%` }} aria-label="鸽子">
          <span>🐦</span>
        </div>
        {phase !== "playing" && (
          <div className="overlay">
            <div className="dialog">
              <h1>{phase === "win" ? "胜利" : "失败"}</h1>
              <p>最终分数 {score}</p>
              <button onClick={reset}>再玩一次</button>
            </div>
          </div>
        )}
      </div>
      <div className="dpad">
        <button onClick={() => moveBy(0, -6)}>上</button>
        <button onClick={() => moveBy(-6, 0)}>左</button>
        <button onClick={() => moveBy(6, 0)}>右</button>
        <button onClick={() => moveBy(0, 6)}>下</button>
      </div>
      <button className="peck-button" onClick={peck}>啄</button>
    </section>
  );
}

function MineMingGame() {
  const [player, setPlayer] = useState(MINE_START);
  const [score, setScore] = useState(10);
  const [phase, setPhase] = useState("ready");
  const [mines, setMines] = useState(() => createMineLayout());
  const [revealedMines, setRevealedMines] = useState(() => new Set());
  const [blasts, setBlasts] = useState([]);
  const audioRef = useRef(null);
  const blastTimersRef = useRef([]);

  const cells = useMemo(
    () =>
      Array.from({ length: MINE_ROWS * MINE_COLS }, (_, index) => ({
        row: Math.floor(index / MINE_COLS),
        col: index % MINE_COLS
      })),
    []
  );

  const message = useMemo(() => {
    if (phase === "win") return "抵达终点";
    if (phase === "lose") return "分数归零";
    if (phase === "ready") return "准备出发";
    return score <= 3 ? "谨慎前进" : "前往终点";
  }, [phase, score]);

  useEffect(() => {
    function onKeyDown(event) {
      const movement = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
        w: [-1, 0],
        W: [-1, 0],
        s: [1, 0],
        S: [1, 0],
        a: [0, -1],
        A: [0, -1],
        d: [0, 1],
        D: [0, 1]
      };

      if (event.key === "Enter" && phase !== "playing") {
        event.preventDefault();
        reset();
        return;
      }

      const direction = movement[event.key];
      if (!direction) return;
      event.preventDefault();
      moveBy(direction[0], direction[1]);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, player, score, mines, revealedMines]);

  useEffect(() => {
    return () => {
      blastTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      audioRef.current?.close?.();
    };
  }, []);

  function reset() {
    blastTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    blastTimersRef.current = [];
    setPlayer(MINE_START);
    setScore(10);
    setPhase("playing");
    setMines(createMineLayout());
    setRevealedMines(new Set());
    setBlasts([]);
  }

  function moveBy(rowDelta, colDelta) {
    if (phase !== "playing") return;

    const next = {
      row: clamp(player.row + rowDelta, 0, MINE_ROWS - 1),
      col: clamp(player.col + colDelta, 0, MINE_COLS - 1)
    };
    if (next.row === player.row && next.col === player.col) return;

    setPlayer(next);

    const key = mineKey(next);
    const isNewMine = mines.has(key) && !revealedMines.has(key);
    if (isNewMine) {
      const nextScore = Math.max(0, score - 1);
      setScore(nextScore);
      setRevealedMines((current) => {
        const nextRevealed = new Set(current);
        nextRevealed.add(key);
        return nextRevealed;
      });
      triggerBlast(next);
      playMineSound();
      if (nextScore <= 0) {
        setPhase("lose");
        return;
      }
    }

    if (next.row === MINE_GOAL.row && next.col === MINE_GOAL.col) {
      setPhase("win");
    }
  }

  function moveToCell(cell) {
    if (phase !== "playing") return;
    const rowDelta = cell.row - player.row;
    const colDelta = cell.col - player.col;
    if (Math.abs(rowDelta) + Math.abs(colDelta) !== 1) return;
    moveBy(rowDelta, colDelta);
  }

  function triggerBlast(cell) {
    const id = `${mineKey(cell)}-${Date.now()}-${Math.random()}`;
    setBlasts((current) => [...current, { id, ...cell }]);
    const timer = window.setTimeout(() => {
      setBlasts((current) => current.filter((blast) => blast.id !== id));
    }, 620);
    blastTimersRef.current.push(timer);
  }

  function playMineSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const context = audioRef.current ?? new AudioContext();
    audioRef.current = context;
    if (context.state === "suspended") context.resume();

    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(118, now);
    oscillator.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.28);
  }

  return (
    <section className="playfield mine-field">
      <GameHud items={[["分数", score], ["地雷", `${revealedMines.size}/${mines.size}`], ["状态", message]]} />
      <div className="mine-board">
        <div className="mine-grid" role="grid" aria-label="小明踩地雷地图">
          {cells.map((cell) => {
            const key = mineKey(cell);
            const isStart = cell.row === MINE_START.row && cell.col === MINE_START.col;
            const isGoal = cell.row === MINE_GOAL.row && cell.col === MINE_GOAL.col;
            const isPlayer = cell.row === player.row && cell.col === player.col;
            const isRevealed = revealedMines.has(key);
            const isMine = mines.has(key);
            const shouldShowMine = isRevealed || ((phase === "win" || phase === "lose") && isMine);
            const hasBlast = blasts.some((blast) => blast.row === cell.row && blast.col === cell.col);
            const isNearPlayer = Math.abs(cell.row - player.row) + Math.abs(cell.col - player.col) === 1;
            const cellLabel = isPlayer ? "小明当前位置" : isGoal ? "终点" : isStart ? "起点" : isMine ? "地雷格子" : "地面";

            return (
              <button
                type="button"
                className={[
                  "mine-cell",
                  isStart ? "start" : "",
                  isGoal ? "goal" : "",
                  isMine ? "has-mine" : "",
                  isPlayer ? "current" : "",
                  isNearPlayer ? "near" : "",
                  isRevealed ? "revealed" : "",
                  shouldShowMine ? "show-mine" : "",
                  hasBlast ? "exploding" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                key={key}
                onClick={() => moveToCell(cell)}
                aria-label={cellLabel}
              >
                {isStart && !isPlayer && <span className="mine-label">起</span>}
                {isGoal && !isPlayer && <span className="mine-label">终</span>}
                {shouldShowMine && <span className="mine-mark" aria-hidden="true" />}
                {hasBlast && (
                  <span className="mine-blast" aria-hidden="true">
                    <i />
                  </span>
                )}
                {isPlayer && <span className="ming-token" aria-hidden="true">明</span>}
              </button>
            );
          })}
        </div>
      </div>
      {phase !== "playing" && (
        <div className="overlay">
          <div className="dialog">
            <h1>{phase === "win" ? "胜利" : phase === "lose" ? "失败" : "小明踩地雷"}</h1>
            <p>{phase === "win" ? `到达终点，最终分数 ${score}` : phase === "lose" ? "分数归零，游戏结束。" : "10 分起步，抵达终点。"}</p>
            <button onClick={reset}>{phase === "ready" ? "开始游戏" : "再玩一次"}</button>
          </div>
        </div>
      )}
      <div className="dpad mine-dpad">
        <button onClick={() => moveBy(-1, 0)}>上</button>
        <button onClick={() => moveBy(0, -1)}>左</button>
        <button onClick={() => moveBy(0, 1)}>右</button>
        <button onClick={() => moveBy(1, 0)}>下</button>
      </div>
    </section>
  );
}

function AnimalBaseballGame() {
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [batDirection, setBatDirection] = useState("right");
  const [target, setTarget] = useState(() => pickBaseballTarget());
  const [ball, setBall] = useState({ status: "idle", progress: 0, result: "ready", flight: null });
  const [feedback, setFeedback] = useState("准备击球");
  const rafRef = useRef(0);
  const nextPitchTimerRef = useRef(0);
  const pitchIdRef = useRef(0);
  const gameRef = useRef({ phase, score, attempt, batDirection, target, ball });

  const targetDirection = getBaseballDirection(target.id);
  const batInfo = getBaseballDirection(batDirection);
  const ballStyle = getBaseballBallStyle(ball, batDirection, target);
  const canHitNow = phase === "playing" && ball.status === "pitching" && ball.progress >= BASEBALL_HIT_MIN && ball.progress <= BASEBALL_HIT_MAX;
  const feedbackText = canHitNow ? "现在挥棒" : feedback;
  const chanceLabel = phase === "playing" ? `${Math.min(attempt + 1, BASEBALL_PITCHES)}/${BASEBALL_PITCHES}` : `${attempt}/${BASEBALL_PITCHES}`;
  const resultText = score >= BASEBALL_WIN_SCORE ? "胜利" : "失败";

  useEffect(() => {
    gameRef.current = { phase, score, attempt, batDirection, target, ball };
  }, [phase, score, attempt, batDirection, target, ball]);

  useEffect(() => {
    function onKeyDown(event) {
      const directionKeys = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        W: "up",
        s: "down",
        S: "down",
        a: "left",
        A: "left",
        d: "right",
        D: "right"
      };

      if (event.key === "Enter" && gameRef.current.phase !== "playing") {
        event.preventDefault();
        reset();
        return;
      }

      if (event.key === " ") {
        event.preventDefault();
        swing();
        return;
      }

      const nextDirection = directionKeys[event.key];
      if (nextDirection) {
        event.preventDefault();
        chooseDirection(nextDirection);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(nextPitchTimerRef.current);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function reset() {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(nextPitchTimerRef.current);
    pitchIdRef.current += 1;
    const startBall = { status: "idle", progress: 0, result: "ready", flight: null };
    const startTarget = pickBaseballTarget();
    gameRef.current = {
      phase: "playing",
      score: 0,
      attempt: 0,
      batDirection: "right",
      target: startTarget,
      ball: startBall
    };
    setPhase("playing");
    setScore(0);
    setAttempt(0);
    setBatDirection("right");
    setTarget(startTarget);
    setBall(startBall);
    setFeedback("先调方向，等提示亮起再挥棒");
    startPitch(startTarget);
  }

  function chooseDirection(direction) {
    gameRef.current = { ...gameRef.current, batDirection: direction };
    setBatDirection(direction);
  }

  function startPitch(targetOverride) {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(nextPitchTimerRef.current);
    const pitchId = pitchIdRef.current + 1;
    const nextTarget = targetOverride ?? pickBaseballTarget();
    const nextBall = { status: "pitching", progress: 0, result: null, flight: null };
    pitchIdRef.current = pitchId;
    gameRef.current = { ...gameRef.current, phase: "playing", target: nextTarget, ball: nextBall };
    setPhase("playing");
    setTarget(nextTarget);
    setBall(nextBall);
    setFeedback(`目标：${nextTarget.label}，等球靠近再挥棒`);

    const startedAt = performance.now();
    const duration = 2600;
    function tick(now) {
      if (pitchIdRef.current !== pitchId) return;
      const progress = Math.min(1, (now - startedAt) / duration);
      const movingBall = { status: "pitching", progress, result: null, flight: null };
      gameRef.current = { ...gameRef.current, ball: movingBall };
      setBall(movingBall);
      if (progress >= 1) {
        finishPitch(false, "time", pitchId);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function swing() {
    const current = gameRef.current;
    if (current.phase !== "playing" || current.ball.status !== "pitching") return;
    const inHitWindow = current.ball.progress >= BASEBALL_HIT_MIN && current.ball.progress <= BASEBALL_HIT_MAX;
    const rightDirection = current.batDirection === current.target.id;
    finishPitch(inHitWindow && rightDirection, inHitWindow ? "direction" : "timing", pitchIdRef.current);
  }

  function finishPitch(success, missReason, pitchId) {
    if (pitchIdRef.current !== pitchId) return;
    cancelAnimationFrame(rafRef.current);
    pitchIdRef.current += 1;

    const current = gameRef.current;
    const nextAttempt = current.attempt + 1;
    const nextScore = current.score + (success ? 1 : 0);
    const nextBall = {
      status: success ? "hit" : "miss",
      progress: 1,
      result: success ? "hit" : missReason,
      flight: success ? current.target.id : missReason === "direction" ? current.batDirection : "drop"
    };
    const nextPhase = nextAttempt >= BASEBALL_PITCHES ? "over" : "playing";

    gameRef.current = {
      ...current,
      phase: nextPhase,
      score: nextScore,
      attempt: nextAttempt,
      ball: nextBall
    };
    setScore(nextScore);
    setAttempt(nextAttempt);
    setBall(nextBall);
    setPhase(nextPhase);

    if (success) {
      setFeedback("精准命中 +1");
    } else if (missReason === "direction") {
      setFeedback(`方向不对，目标在${current.target.label}`);
    } else if (missReason === "timing") {
      setFeedback("挥棒时机没对上");
    } else {
      setFeedback("错过这一球");
    }

    if (nextPhase === "playing") {
      nextPitchTimerRef.current = window.setTimeout(() => startPitch(), 1100);
    }
  }

  return (
    <section className="playfield baseball-field">
      <GameHud items={[["分数", score], ["机会", chanceLabel], ["目标", targetDirection.label]]} />
      <div className={`baseball-board ${canHitNow ? "hit-ready" : ""}`}>
        <div className={`baseball-target target-${target.id} ${ball.status === "hit" ? "hit" : ""}`}>
          <span>目标</span>
          <strong>{targetDirection.symbol}</strong>
        </div>
        <div className="baseball-grass" aria-hidden="true" />
        <div className="baseball-diamond" aria-hidden="true" />
        <div className="pitcher" aria-label="投手">
          <span>🦊</span>
        </div>
        <div className="baseball-hit-zone" aria-hidden="true">
          <span>挥棒</span>
        </div>
        <div className={`baseball-ball ball-${ball.status}`} style={ballStyle} aria-label="棒球">
          ⚾
        </div>
        <div className={`animal-batter swing-${batDirection} ${ball.status === "hit" ? "hit" : ""} ${ball.status === "miss" ? "miss" : ""}`} aria-label="打者">
          <span className="animal-face">🐻</span>
          <span className="baseball-bat" aria-hidden="true" />
        </div>
        <div className="baseball-feedback">
          <span>{feedbackText}</span>
          <strong>球棒：{batInfo.label}</strong>
        </div>
      </div>
      {phase !== "playing" && (
        <div className="overlay">
          <div className="dialog">
            <h1>{phase === "over" ? resultText : "动物打棒球"}</h1>
            <p>{phase === "over" ? `最终得分 ${score}/${BASEBALL_PITCHES}，${BASEBALL_WIN_SCORE} 分及以上获胜。` : "方向键或 WASD 调整球棒方向，空格挥棒。"}</p>
            <button onClick={reset}>{phase === "over" ? "再玩一次" : "开始游戏"}</button>
          </div>
        </div>
      )}
      <div className="dpad baseball-dpad">
        <button onClick={() => chooseDirection("up")}>上</button>
        <button onClick={() => chooseDirection("left")}>左</button>
        <button onClick={() => chooseDirection("right")}>右</button>
        <button onClick={() => chooseDirection("down")}>下</button>
      </div>
      <button className="swing-button" onClick={swing}>挥棒</button>
    </section>
  );
}

function RabbitMazeGame() {
  const [maze, setMaze] = useState(() => createRabbitMaze());
  const [rabbit, setRabbit] = useState(RABBIT_START);
  const [phase, setPhase] = useState("ready");
  const [steps, setSteps] = useState(0);
  const [bumps, setBumps] = useState(0);
  const [energy, setEnergy] = useState(maze.energy);
  const [lastMove, setLastMove] = useState("准备出发");

  const rows = maze.grid.length;
  const cols = maze.grid[0].length;
  const cells = useMemo(
    () =>
      maze.grid.flatMap((line, row) =>
        [...line].map((type, col) => ({
          row,
          col,
          type
        }))
      ),
    [maze]
  );
  const message = useMemo(() => {
    if (phase === "win") return "吃到胡萝卜";
    if (phase === "lose") return "体力用完";
    if (phase === "ready") return "找到出口";
    return lastMove;
  }, [phase, lastMove]);

  useEffect(() => {
    function onKeyDown(event) {
      const movement = {
        ArrowUp: [-1, 0, "向上"],
        ArrowDown: [1, 0, "向下"],
        ArrowLeft: [0, -1, "向左"],
        ArrowRight: [0, 1, "向右"],
        w: [-1, 0, "向上"],
        W: [-1, 0, "向上"],
        s: [1, 0, "向下"],
        S: [1, 0, "向下"],
        a: [0, -1, "向左"],
        A: [0, -1, "向左"],
        d: [0, 1, "向右"],
        D: [0, 1, "向右"]
      };

      if (event.key === "Enter" && phase !== "playing") {
        event.preventDefault();
        reset();
        return;
      }

      const direction = movement[event.key];
      if (!direction) return;
      event.preventDefault();
      moveBy(direction[0], direction[1], direction[2]);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, rabbit, energy, maze]);

  function reset() {
    const nextMaze = createRabbitMaze();
    setMaze(nextMaze);
    setRabbit(nextMaze.start);
    setSteps(0);
    setBumps(0);
    setEnergy(nextMaze.energy);
    setLastMove("新迷宫已生成");
    setPhase("playing");
  }

  function isWall(row, col) {
    return row < 0 || col < 0 || row >= rows || col >= cols || maze.grid[row][col] === "#";
  }

  function moveBy(rowDelta, colDelta, label) {
    if (phase !== "playing") return;
    const next = {
      row: rabbit.row + rowDelta,
      col: rabbit.col + colDelta
    };

    if (isWall(next.row, next.col)) {
      const nextEnergy = Math.max(0, energy - 2);
      setBumps((current) => current + 1);
      setEnergy(nextEnergy);
      setLastMove(`${label}走不通`);
      if (nextEnergy <= 0) setPhase("lose");
      return;
    }

    const mudCost = maze.mud.has(`${next.row}:${next.col}`) ? 2 : 0;
    const nextEnergy = Math.max(0, energy - 1 - mudCost);
    setRabbit(next);
    setSteps((current) => current + 1);
    setEnergy(nextEnergy);
    if (nextEnergy <= 0) {
      setLastMove("体力用完");
      setPhase("lose");
      return;
    }
    if (next.row === maze.goal.row && next.col === maze.goal.col) {
      setLastMove("找到胡萝卜");
      setPhase("win");
      return;
    }
    setLastMove(mudCost ? `${label}踩到泥坑` : `${label}前进`);
  }

  function moveToCell(cell) {
    const rowDelta = cell.row - rabbit.row;
    const colDelta = cell.col - rabbit.col;
    if (Math.abs(rowDelta) + Math.abs(colDelta) !== 1) return;
    const label = rowDelta < 0 ? "向上" : rowDelta > 0 ? "向下" : colDelta < 0 ? "向左" : "向右";
    moveBy(rowDelta, colDelta, label);
  }

  return (
    <section className="playfield rabbit-field">
      <GameHud items={[["体力", energy], ["步数", steps], ["状态", message]]} />
      <div className="rabbit-board">
        <div className="rabbit-scene" aria-hidden="true">
          <span className="rabbit-cloud cloud-one" />
          <span className="rabbit-cloud cloud-two" />
        </div>
        <div
          className="rabbit-maze"
          role="grid"
          aria-label="兔子迷宫"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
          }}
        >
          {cells.map((cell) => {
            const key = `${cell.row}:${cell.col}`;
            const isRabbit = cell.row === rabbit.row && cell.col === rabbit.col;
            const isStart = cell.type === "S";
            const isGoal = cell.type === "C";
            const isWallCell = cell.type === "#";
            const isMud = maze.mud.has(key);
            const isNearRabbit = Math.abs(cell.row - rabbit.row) + Math.abs(cell.col - rabbit.col) === 1;

            return (
              <button
                type="button"
                className={[
                  "rabbit-cell",
                  isWallCell ? "wall" : "path",
                  isStart ? "start" : "",
                  isGoal ? "goal" : "",
                  isMud ? "mud" : "",
                  isRabbit ? "current" : "",
                  isNearRabbit ? "near" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                key={key}
                onClick={() => moveToCell(cell)}
                aria-label={isRabbit ? "兔子当前位置" : isGoal ? "胡萝卜出口" : isWallCell ? "墙" : "路线"}
              >
                {isStart && !isRabbit && <span className="rabbit-label">起</span>}
                {isMud && !isRabbit && <span className="mud-mark" />}
                {isGoal && !isRabbit && <span className="carrot-token">🥕</span>}
                {isRabbit && <span className="rabbit-token">🐰</span>}
              </button>
            );
          })}
        </div>
      </div>
      {phase !== "playing" && (
        <div className="overlay">
          <div className="dialog">
            <h1>{phase === "win" ? "胜利" : phase === "lose" ? "失败" : "兔子走迷宫"}</h1>
            <p>
              {phase === "win"
                ? `兔子走了 ${steps} 步，剩余体力 ${energy}，吃到了胡萝卜。`
                : phase === "lose"
                  ? `体力用完了，撞墙 ${bumps} 次。`
                  : "方向键或 WASD 控制兔子，每局迷宫都会重新生成。"}
            </p>
            <button onClick={reset}>{phase === "ready" ? "开始游戏" : "再玩一次"}</button>
          </div>
        </div>
      )}
      <div className="dpad rabbit-dpad">
        <button onClick={() => moveBy(-1, 0, "向上")}>上</button>
        <button onClick={() => moveBy(0, -1, "向左")}>左</button>
        <button onClick={() => moveBy(0, 1, "向右")}>右</button>
        <button onClick={() => moveBy(1, 0, "向下")}>下</button>
      </div>
    </section>
  );
}

function CatMouseChaseGame() {
  const [mouse, setMouse] = useState(CHASE_START);
  const [cat, setCat] = useState(CHASE_CAT_START);
  const [phase, setPhase] = useState("ready");
  const [steps, setSteps] = useState(0);
  const [slowMoves, setSlowMoves] = useState(0);
  const [message, setMessage] = useState("准备开跑");
  const gameRef = useRef({ mouse: CHASE_START, cat: CHASE_CAT_START, phase: "ready", slowMoves: 0 });

  const cells = useMemo(
    () =>
      Array.from({ length: CHASE_ROWS * CHASE_COLS }, (_, index) => ({
        row: Math.floor(index / CHASE_COLS),
        col: index % CHASE_COLS
      })),
    []
  );
  const status = phase === "win" ? "老鼠拿旗" : phase === "lose" ? "猫追到了" : slowMoves > 0 ? "减速中" : message;

  useEffect(() => {
    gameRef.current = { mouse, cat, phase, slowMoves };
  }, [mouse, cat, phase, slowMoves]);

  useEffect(() => {
    function onKeyDown(event) {
      const movement = {
        ArrowUp: [-1, 0, "向上"],
        ArrowDown: [1, 0, "向下"],
        ArrowLeft: [0, -1, "向左"],
        ArrowRight: [0, 1, "向右"],
        w: [-1, 0, "向上"],
        W: [-1, 0, "向上"],
        s: [1, 0, "向下"],
        S: [1, 0, "向下"],
        a: [0, -1, "向左"],
        A: [0, -1, "向左"],
        d: [0, 1, "向右"],
        D: [0, 1, "向右"]
      };

      if (event.key === "Enter" && gameRef.current.phase !== "playing") {
        event.preventDefault();
        reset();
        return;
      }

      if (event.key === " ") {
        event.preventDefault();
        return;
      }

      const direction = movement[event.key];
      if (!direction) return;
      event.preventDefault();
      moveMouse(direction[0], direction[1], direction[2]);
    }

    const timer = window.setInterval(() => {
      const current = gameRef.current;
      if (current.phase !== "playing") return;
      const nextCat = getNextCatStep(current.cat, current.mouse);
      applyChaseState(current.mouse, nextCat, current.slowMoves, "猫追近了");
    }, 720);

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function reset() {
    gameRef.current = { mouse: CHASE_START, cat: CHASE_CAT_START, phase: "playing", slowMoves: 0 };
    setMouse(CHASE_START);
    setCat(CHASE_CAT_START);
    setSteps(0);
    setSlowMoves(0);
    setMessage("冲向旗子");
    setPhase("playing");
  }

  function isBlocked(cell) {
    return cell.row < 0 || cell.col < 0 || cell.row >= CHASE_ROWS || cell.col >= CHASE_COLS || CHASE_WALLS.has(chaseKey(cell));
  }

  function moveMouse(rowDelta, colDelta, label) {
    const current = gameRef.current;
    if (current.phase !== "playing") return;

    const nextMouse = {
      row: current.mouse.row + rowDelta,
      col: current.mouse.col + colDelta
    };
    if (isBlocked(nextMouse)) {
      setMessage(`${label}被路障挡住`);
      return;
    }

    const steppedTrap = CHASE_TRAPS.has(chaseKey(nextMouse));
    const nextSlowMoves = steppedTrap ? 3 : Math.max(0, current.slowMoves - 1);
    let nextCat = current.cat;
    if (current.slowMoves > 0 || steppedTrap) nextCat = getNextCatStep(nextCat, nextMouse);

    setSteps((value) => value + 1);
    applyChaseState(nextMouse, nextCat, nextSlowMoves, steppedTrap ? "踩到陷阱，速度变慢" : `${label}冲刺`);
  }

  function applyChaseState(nextMouse, nextCat, nextSlowMoves, nextMessage) {
    const reachedFinish = nextMouse.row === CHASE_FINISH.row && nextMouse.col === CHASE_FINISH.col;
    const caught = nextMouse.row === nextCat.row && nextMouse.col === nextCat.col;
    const nextPhase = reachedFinish ? "win" : caught ? "lose" : "playing";

    gameRef.current = { mouse: nextMouse, cat: nextCat, phase: nextPhase, slowMoves: nextSlowMoves };
    setMouse(nextMouse);
    setCat(nextCat);
    setSlowMoves(nextSlowMoves);
    setMessage(nextMessage);
    setPhase(nextPhase);
  }

  return (
    <section className="playfield chase-field">
      <GameHud items={[["步数", steps], ["减速", slowMoves], ["状态", status]]} />
      <div className="chase-board">
        <div className="chase-track">
          <div className="chase-grid" role="grid" aria-label="猫和老鼠追逐赛道">
            {cells.map((cell) => {
              const key = chaseKey(cell);
              const isMouse = cell.row === mouse.row && cell.col === mouse.col;
              const isCat = cell.row === cat.row && cell.col === cat.col;
              const isFinish = cell.row === CHASE_FINISH.row && cell.col === CHASE_FINISH.col;
              const isStart = cell.row === CHASE_START.row && cell.col === CHASE_START.col;
              const isWall = CHASE_WALLS.has(key);
              const isTrap = CHASE_TRAPS.has(key);

              return (
                <button
                  type="button"
                  className={[
                    "chase-cell",
                    isWall ? "wall" : "road",
                    isTrap ? "trap" : "",
                    isFinish ? "finish" : "",
                    isStart ? "start" : "",
                    isMouse ? "mouse-here" : "",
                    isCat ? "cat-here" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  key={key}
                  onClick={() => {
                    const rowDelta = cell.row - mouse.row;
                    const colDelta = cell.col - mouse.col;
                    if (Math.abs(rowDelta) + Math.abs(colDelta) === 1) moveMouse(rowDelta, colDelta, "点击");
                  }}
                  aria-label={isMouse ? "老鼠当前位置" : isCat ? "猫的位置" : isFinish ? "终点旗子" : isTrap ? "陷阱" : isWall ? "路障" : "跑道"}
                >
                  {isFinish && !isMouse && <span className="flag-token">🏁</span>}
                  {isTrap && !isMouse && !isCat && <span className="trap-token">⚠</span>}
                  {isStart && !isMouse && <span className="chase-label">起</span>}
                  {isCat && <span className="cat-token">🐱</span>}
                  {isMouse && <span className={`mouse-token ${phase === "win" ? "with-flag" : ""}`}>🐭{phase === "win" ? "🏁" : ""}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {phase !== "playing" && (
        <div className="overlay">
          <div className="dialog">
            <h1>{phase === "win" ? "胜利" : phase === "lose" ? "失败" : "猫和老鼠追逐比赛"}</h1>
            <p>
              {phase === "win"
                ? `老鼠拿到旗子，猫输了，猫做 5 个波比跳。`
                : phase === "lose"
                  ? "猫追到了老鼠，老鼠输了，老鼠做 5 个波比跳。"
                  : "方向键或 WASD 控制老鼠，避开陷阱跑到旗子。"}
            </p>
            <button onClick={reset}>{phase === "ready" ? "开始比赛" : "再比一次"}</button>
          </div>
        </div>
      )}
      <div className="dpad chase-dpad">
        <button onClick={() => moveMouse(-1, 0, "向上")}>上</button>
        <button onClick={() => moveMouse(0, -1, "向左")}>左</button>
        <button onClick={() => moveMouse(0, 1, "向右")}>右</button>
        <button onClick={() => moveMouse(1, 0, "向下")}>下</button>
      </div>
    </section>
  );
}

const HIDE_ROWS = 5;
const HIDE_COLS = 7;
const HIDE_START = { row: 4, col: 0 };
const HIDE_SPOTS = [
  { row: 0, col: 1, type: "tree", label: "大树后面" },
  { row: 0, col: 5, type: "bush", label: "草丛里" },
  { row: 1, col: 3, type: "slide", label: "滑梯后面" },
  { row: 2, col: 0, type: "bush", label: "草丛里" },
  { row: 2, col: 6, type: "tree", label: "大树后面" },
  { row: 3, col: 2, type: "slide", label: "滑梯后面" },
  { row: 4, col: 5, type: "bush", label: "草丛里" }
];

function HideAndSeekGame() {
  const [phase, setPhase] = useState("ready");
  const [player, setPlayer] = useState(HIDE_START);
  const [animalSpot, setAnimalSpot] = useState(null);
  const [countdown, setCountdown] = useState(10);
  const [timeLeft, setTimeLeft] = useState(60);
  const [checked, setChecked] = useState(new Set());
  const [message, setMessage] = useState("准备找小动物");
  const gameRef = useRef({ phase: "ready", player: HIDE_START, animalSpot: null, checked: new Set() });

  useEffect(() => {
    gameRef.current = { phase, player, animalSpot, checked };
  }, [phase, player, animalSpot, checked]);

  useEffect(() => {
    function onKeyDown(event) {
      const movement = {
        ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        w: [-1, 0], W: [-1, 0], s: [1, 0], S: [1, 0], a: [0, -1], A: [0, -1], d: [0, 1], D: [0, 1]
      };
      if (event.key === "Enter" && gameRef.current.phase !== "playing" && gameRef.current.phase !== "countdown") {
        event.preventDefault();
        startGame();
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        checkNearby();
        return;
      }
      const direction = movement[event.key];
      if (direction) {
        event.preventDefault();
        moveBy(direction[0], direction[1]);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (phase !== "countdown") return undefined;
    const timer = window.setInterval(() => {
      setCountdown((current) => {
        if (current <= 0) {
          window.clearInterval(timer);
          setPhase("playing");
          setMessage("公园亮起来了，快找！");
          return current;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return undefined;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setPhase("lose");
          setMessage("时间到了，小动物没有找到");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  function startGame() {
    const spot = HIDE_SPOTS[Math.floor(Math.random() * HIDE_SPOTS.length)];
    const nextChecked = new Set();
    gameRef.current = { phase: "countdown", player: HIDE_START, animalSpot: spot, checked: nextChecked };
    setPlayer(HIDE_START);
    setAnimalSpot(spot);
    setChecked(nextChecked);
    setCountdown(10);
    setTimeLeft(60);
    setMessage("小动物正在藏起来…");
    setPhase("countdown");
  }

  function moveBy(rowDelta, colDelta) {
    const current = gameRef.current;
    if (current.phase !== "playing") return;
    const next = { row: current.player.row + rowDelta, col: current.player.col + colDelta };
    if (next.row < 0 || next.col < 0 || next.row >= HIDE_ROWS || next.col >= HIDE_COLS) return;
    gameRef.current = { ...current, player: next };
    setPlayer(next);
    setMessage("靠近草丛、大树或滑梯后按空格检查");
  }

  function checkNearby() {
    const current = gameRef.current;
    if (current.phase !== "playing") return;
    const nearby = HIDE_SPOTS
      .filter((spot) => Math.abs(spot.row - current.player.row) + Math.abs(spot.col - current.player.col) <= 1)
      .sort((a, b) => Math.abs(a.row - current.player.row) + Math.abs(a.col - current.player.col) - (Math.abs(b.row - current.player.row) + Math.abs(b.col - current.player.col)))[0];
    if (!nearby) {
      setMessage("附近没有可以躲藏的地方");
      return;
    }
    const key = hideKey(nearby);
    if (nearby.row === current.animalSpot.row && nearby.col === current.animalSpot.col) {
      setChecked((value) => new Set([...value, key]));
      setMessage(`找到了！小动物藏在${nearby.label}`);
      setPhase("win");
      return;
    }
    setChecked((value) => new Set([...value, key]));
    setMessage(`${nearby.label}没有小动物，再找找！`);
  }

  const cells = useMemo(() => Array.from({ length: HIDE_ROWS * HIDE_COLS }, (_, index) => ({ row: Math.floor(index / HIDE_COLS), col: index % HIDE_COLS })), []);
  const spotForCell = (cell) => HIDE_SPOTS.find((spot) => spot.row === cell.row && spot.col === cell.col);

  return (
    <section className={`playfield hide-field ${phase === "countdown" ? "is-dark" : ""}`}>
      <GameHud items={[["剩余时间", phase === "countdown" ? "等待中" : `${timeLeft} 秒`], ["已检查", `${checked.size}/${HIDE_SPOTS.length}`], ["提示", phase === "countdown" ? "别偷看" : message]]} />
      <div className="hide-board">
        <div className="hide-sun" aria-hidden="true" />
        <div className="hide-grid" role="grid" aria-label="捉迷藏公园">
          {cells.map((cell) => {
            const spot = spotForCell(cell);
            const isPlayer = player.row === cell.row && player.col === cell.col;
            const isFound = phase === "win" && animalSpot && spot && hideKey(spot) === hideKey(animalSpot);
            const wasChecked = spot && checked.has(hideKey(spot));
            return (
              <button
                className={`hide-cell ${spot ? `hide-${spot.type}` : ""} ${isPlayer ? "player-here" : ""} ${wasChecked ? "checked" : ""}`}
                type="button"
                key={hideKey(cell)}
                onClick={() => {
                  const rowDelta = cell.row - player.row;
                  const colDelta = cell.col - player.col;
                  if (Math.abs(rowDelta) + Math.abs(colDelta) === 1) moveBy(rowDelta, colDelta);
                }}
                aria-label={isPlayer ? "你的位置" : spot ? spot.label : "公园小路"}
              >
                {spot && <span className="hide-place" aria-hidden="true"><b>{spot.type === "tree" ? "🌳" : spot.type === "bush" ? "🌿" : "🛝"}</b></span>}
                {wasChecked && !isFound && <span className="hide-check" aria-hidden="true">×</span>}
                {isFound && <span className="hide-animal revealed" aria-label="找到的小动物">🦊</span>}
                {isPlayer && <span className="hide-player" aria-hidden="true">🧒</span>}
              </button>
            );
          })}
        </div>
      </div>
      {phase === "countdown" && <div className="hide-countdown" aria-live="assertive"><span>小动物正在藏起来</span><strong>{countdown}</strong><small>秒后开始寻找</small></div>}
      {(phase === "ready" || phase === "win" || phase === "lose") && (
        <div className={`overlay hide-result-overlay ${phase === "win" ? "hide-win-overlay" : ""}`}>
          <div className="dialog">
            <h1>{phase === "win" ? "找到了！" : phase === "lose" ? "时间到" : "公园捉迷藏"}</h1>
            <p>{phase === "win" ? `你还剩 ${timeLeft} 秒，小动物就在${animalSpot?.label}。` : phase === "lose" ? `小动物藏在${animalSpot?.label}，下次一定能找到。` : "开始后先黑屏倒计时 10 秒。公园亮起后用方向键或 WASD 移动，靠近躲藏处按空格检查。"}</p>
            <button onClick={startGame}>{phase === "ready" ? "开始躲猫猫" : "再玩一次"}</button>
          </div>
        </div>
      )}
      <button className="check-button" onClick={checkNearby}>检查（空格）</button>
      <div className="dpad hide-dpad">
        <button onClick={() => moveBy(-1, 0)}>上</button><button onClick={() => moveBy(0, -1)}>左</button><button onClick={() => moveBy(0, 1)}>右</button><button onClick={() => moveBy(1, 0)}>下</button>
      </div>
    </section>
  );
}

function hideKey(cell) {
  return `${cell.row}:${cell.col}`;
}

const RING_TARGETS = [
  { row: 0, col: 0, type: "watermelon", icon: "🍉", label: "西瓜" },
  { row: 0, col: 1, type: "watermelon", icon: "🍉", label: "西瓜" },
  { row: 0, col: 2, type: "orange", icon: "🍊", label: "橙子" },
  { row: 0, col: 3, type: "glass", icon: "▥", label: "玻璃" },
  { row: 0, col: 4, type: "watermelon", icon: "🍉", label: "西瓜" },
  { row: 1, col: 0, type: "banana", icon: "🍌", label: "香蕉" },
  { row: 1, col: 1, type: "roof", icon: "⌂", label: "房顶" },
  { row: 1, col: 2, type: "watermelon", icon: "🍉", label: "西瓜" },
  { row: 1, col: 3, type: "watermelon", icon: "🍉", label: "西瓜" },
  { row: 1, col: 4, type: "glass", icon: "▥", label: "玻璃" }
];

function RingTossGame() {
  const [phase, setPhase] = useState("ready");
  const [aim, setAim] = useState({ row: 0, col: 0 });
  const [rings, setRings] = useState(10);
  const [score, setScore] = useState(0);
  const [throwing, setThrowing] = useState(false);
  const [lastResult, setLastResult] = useState("瞄准后按空格投圈");
  const [throwId, setThrowId] = useState(0);
  const gameRef = useRef({ phase: "ready", aim: { row: 0, col: 0 }, rings: 10, score: 0, throwing: false });

  useEffect(() => {
    gameRef.current = { phase, aim, rings, score, throwing };
  }, [phase, aim, rings, score, throwing]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Enter" && gameRef.current.phase !== "playing") {
        event.preventDefault();
        startGame();
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        toss();
        return;
      }
      const moves = {
        ArrowUp: [-1, 0], w: [-1, 0], W: [-1, 0],
        ArrowDown: [1, 0], s: [1, 0], S: [1, 0],
        ArrowLeft: [0, -1], a: [0, -1], A: [0, -1],
        ArrowRight: [0, 1], d: [0, 1], D: [0, 1]
      };
      if (!moves[event.key]) return;
      event.preventDefault();
      moveAim(moves[event.key][0], moves[event.key][1]);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function startGame() {
    const initialAim = { row: 0, col: 0 };
    gameRef.current = { phase: "playing", aim: initialAim, rings: 10, score: 0, throwing: false };
    setPhase("playing");
    setAim(initialAim);
    setRings(10);
    setScore(0);
    setThrowing(false);
    setThrowId(0);
    setLastResult("瞄准后按空格投圈");
  }

  function moveAim(rowDelta, colDelta) {
    if (gameRef.current.phase !== "playing" || gameRef.current.throwing) return;
    const next = {
      row: clamp(gameRef.current.aim.row + rowDelta, 0, 1),
      col: clamp(gameRef.current.aim.col + colDelta, 0, 4)
    };
    gameRef.current = { ...gameRef.current, aim: next };
    setAim(next);
  }

  function toss() {
    const current = gameRef.current;
    if (current.phase !== "playing" || current.throwing || current.rings <= 0) return;
    const target = RING_TARGETS.find((item) => item.row === current.aim.row && item.col === current.aim.col);
    const nextRings = current.rings - 1;
    const nextScore = target.type === "watermelon" ? current.score + 1 : Math.max(0, current.score - (target.type === "glass" || target.type === "roof" ? 1 : 0));
    const result = target.type === "watermelon" ? "套中西瓜，得 1 分！" : target.type === "glass" ? "打到玻璃，扣 1 分" : target.type === "roof" ? "打到房顶，扣 1 分" : `没套中${target.label}，不得分`;
    setThrowId((currentId) => currentId + 1);
    setThrowing(true);
    setRings(nextRings);
    setScore(nextScore);
    setLastResult(result);
    gameRef.current = { ...current, rings: nextRings, score: nextScore, throwing: true };
    window.setTimeout(() => {
      const finalPhase = nextRings <= 0 ? (nextScore >= 5 ? "win" : "lose") : "playing";
      gameRef.current = { ...gameRef.current, phase: finalPhase, throwing: false };
      setThrowing(false);
      setPhase(finalPhase);
    }, 680);
  }

  return (
    <section className="playfield ring-field">
      <GameHud items={[["得分", score], ["剩余圈圈", rings], ["结果", lastResult]]} />
      <div className="ring-board">
        <div className="ring-skyline" aria-hidden="true"><span>☁</span><span>☁</span></div>
        <div className="ring-target-grid" role="grid" aria-label="套圈目标">
          {RING_TARGETS.map((target) => {
            const selected = aim.row === target.row && aim.col === target.col;
            return <button type="button" key={`${target.row}:${target.col}`} className={`ring-target ring-target-${target.type} ${selected ? "selected" : ""}`} onClick={() => { if (!throwing && phase === "playing") { setAim({ row: target.row, col: target.col }); gameRef.current.aim = { row: target.row, col: target.col }; } }} aria-label={target.label}><span>{target.icon}</span><small>{target.label}</small>{selected && <i className="aim-reticle">⌾</i>}</button>;
          })}
        </div>
        <div className="ring-player" aria-hidden="true">🧒</div>
        {throwing && <div key={throwId} className="flying-ring" aria-hidden="true">⭕</div>}
        <div className="ring-ground" aria-hidden="true" />
      </div>
      {phase !== "playing" && <div className="overlay"><div className="dialog"><h1>{phase === "win" ? "胜利" : phase === "lose" ? "失败" : "套圈游戏"}</h1><p>{phase === "win" ? `10 个圈圈用了 ${10 - rings} 个，最终得分 ${score}，套中了 5 个以上西瓜。` : phase === "lose" ? `圈圈用完了，最终得分 ${score}，需要 5 分才能胜利。` : "方向键或 WASD 瞄准目标，按空格扔出圈圈。套中西瓜得分，玻璃和房顶会扣分。"}</p><button onClick={startGame}>{phase === "ready" ? "开始套圈" : "再玩一次"}</button></div></div>}
      <button className="ring-toss-button" onClick={toss}>投圈（空格）</button>
      <div className="dpad ring-dpad"><button onClick={() => moveAim(-1, 0)}>上</button><button onClick={() => moveAim(0, -1)}>左</button><button onClick={() => moveAim(0, 1)}>右</button><button onClick={() => moveAim(1, 0)}>下</button></div>
    </section>
  );
}

function GameHud({ items }) {
  return (
    <div className="hud">
      {items.map(([label, value]) => (
        <div className="stat" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

function createRabbitMaze() {
  const rows = RABBIT_ROWS;
  const cols = RABBIT_COLS;
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "#"));
  const start = { ...RABBIT_START };
  const stack = [start];
  grid[start.row][start.col] = ".";

  while (stack.length) {
    const current = stack[stack.length - 1];
    const nextCells = shuffle([
      { row: current.row - 2, col: current.col, wallRow: current.row - 1, wallCol: current.col },
      { row: current.row + 2, col: current.col, wallRow: current.row + 1, wallCol: current.col },
      { row: current.row, col: current.col - 2, wallRow: current.row, wallCol: current.col - 1 },
      { row: current.row, col: current.col + 2, wallRow: current.row, wallCol: current.col + 1 }
    ]).filter((cell) => cell.row > 0 && cell.col > 0 && cell.row < rows - 1 && cell.col < cols - 1 && grid[cell.row][cell.col] === "#");

    if (!nextCells.length) {
      stack.pop();
      continue;
    }

    const next = nextCells[0];
    grid[next.wallRow][next.wallCol] = ".";
    grid[next.row][next.col] = ".";
    stack.push({ row: next.row, col: next.col });
  }

  for (let row = 1; row < rows - 1; row += 1) {
    for (let col = 1; col < cols - 1; col += 1) {
      if (grid[row][col] !== "#") continue;
      const verticalPath = grid[row - 1][col] === "." && grid[row + 1][col] === ".";
      const horizontalPath = grid[row][col - 1] === "." && grid[row][col + 1] === ".";
      if ((verticalPath || horizontalPath) && Math.random() < 0.18) grid[row][col] = ".";
    }
  }

  const distances = getRabbitDistances(grid, start);
  const openCells = [];
  for (let row = 1; row < rows - 1; row += 1) {
    for (let col = 1; col < cols - 1; col += 1) {
      const key = `${row}:${col}`;
      if (grid[row][col] === "." && distances.has(key)) openCells.push({ row, col, distance: distances.get(key) });
    }
  }

  const distantCells = openCells
    .filter((cell) => cell.distance >= 18)
    .sort((a, b) => b.distance + b.row * 0.35 + b.col * 0.35 - (a.distance + a.row * 0.35 + a.col * 0.35));
  const goal = distantCells[Math.floor(Math.random() * Math.min(5, distantCells.length))] ?? openCells.sort((a, b) => b.distance - a.distance)[0];
  grid[start.row][start.col] = "S";
  grid[goal.row][goal.col] = "C";

  const mud = new Set(
    shuffle(openCells)
      .filter((cell) => cell.distance > 4 && !(cell.row === goal.row && cell.col === goal.col))
      .slice(0, 7)
      .map((cell) => `${cell.row}:${cell.col}`)
  );

  return {
    grid: grid.map((line) => line.join("")),
    start,
    goal,
    mud,
    energy: Math.max(34, Math.min(52, goal.distance + 14))
  };
}

function getRabbitDistances(grid, start) {
  const distances = new Map([[`${start.row}:${start.col}`, 0]]);
  const queue = [start];

  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    const distance = distances.get(`${current.row}:${current.col}`);
    for (const [rowDelta, colDelta] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      const row = current.row + rowDelta;
      const col = current.col + colDelta;
      const key = `${row}:${col}`;
      if (grid[row]?.[col] === "#" || distances.has(key)) continue;
      distances.set(key, distance + 1);
      queue.push({ row, col });
    }
  }

  return distances;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function getNextCatStep(cat, mouse) {
  const queue = [cat];
  const visited = new Set([chaseKey(cat)]);
  const previous = new Map();

  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    if (current.row === mouse.row && current.col === mouse.col) break;

    for (const [rowDelta, colDelta] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      const next = { row: current.row + rowDelta, col: current.col + colDelta };
      const key = chaseKey(next);
      if (visited.has(key) || next.row < 0 || next.col < 0 || next.row >= CHASE_ROWS || next.col >= CHASE_COLS || CHASE_WALLS.has(key)) continue;
      visited.add(key);
      previous.set(key, current);
      queue.push(next);
    }
  }

  const mouseKey = chaseKey(mouse);
  if (!previous.has(mouseKey)) return cat;
  let step = mouse;
  while (previous.has(chaseKey(step)) && chaseKey(previous.get(chaseKey(step))) !== chaseKey(cat)) {
    step = previous.get(chaseKey(step));
  }
  return step;
}

function chaseKey(cell) {
  return `${cell.row}:${cell.col}`;
}

function createMelons() {
  return Array.from({ length: 36 }, (_, index) => ({
    id: index,
    x: 7 + Math.random() * 84,
    y: 13 + Math.random() * 74,
    good: Math.random() > 0.42
  })).sort(() => Math.random() - 0.5);
}

function createMineLayout() {
  const candidates = [];
  for (let row = 0; row < MINE_ROWS; row += 1) {
    for (let col = 0; col < MINE_COLS; col += 1) {
      const nearStart = Math.abs(row - MINE_START.row) + Math.abs(col - MINE_START.col) <= 1;
      const nearGoal = Math.abs(row - MINE_GOAL.row) + Math.abs(col - MINE_GOAL.col) <= 1;
      if (!nearStart && !nearGoal) candidates.push(mineKey({ row, col }));
    }
  }

  return new Set(candidates.sort(() => Math.random() - 0.5).slice(0, 20));
}

function mineKey(cell) {
  return `${cell.row}:${cell.col}`;
}

function pickBaseballTarget() {
  return BASEBALL_DIRECTIONS[Math.floor(Math.random() * BASEBALL_DIRECTIONS.length)];
}

function getBaseballDirection(id) {
  return BASEBALL_DIRECTIONS.find((direction) => direction.id === id) ?? BASEBALL_DIRECTIONS[2];
}

function getBaseballBallStyle(ball, batDirection, target) {
  if (ball.status === "hit") {
    const position = getBaseballDirection(target.id);
    return { left: `${position.x}%`, top: `${position.y}%` };
  }

  if (ball.status === "miss") {
    const position = ball.flight === "drop" ? BASEBALL_DROP_POSITION : getBaseballDirection(ball.flight ?? batDirection);
    return { left: `${position.x}%`, top: `${position.y}%` };
  }

  if (ball.status === "pitching") {
    return {
      left: `${18 + 29 * ball.progress}%`,
      top: `${43 + 20 * ball.progress}%`
    };
  }

  return { left: "18%", top: "43%" };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

createRoot(document.getElementById("root")).render(<App />);
