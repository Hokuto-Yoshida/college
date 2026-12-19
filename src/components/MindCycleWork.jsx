import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

// 5F のワーク「マインドサイクルを知るワーク」（資料: マインドサイクル.pdf / 書籍 p.224〜225, 312）
// 当てはまる項目にチェック → A〜E ごとに点数を合計 → 五角形のマインドチャートで結果を見せる

export const MIND_CYCLE_TITLE = 'マインドサイクルを知るワーク';
export const MIND_CYCLE_SUBTITLE = '潜在能力を発揮するための体感トレーニング';

// チャートの頂点（書籍のチャートと同じ並び: A が上、そこから右回りに B, C, D, E）
export const MIND_CYCLE_AXES = [
    { key: 'A', name: 'マインド・ビューポイント', sub: '心の視点' },
    { key: 'B', name: 'インプット', sub: '感じる' },
    { key: 'C', name: 'want', sub: '原動力' },
    { key: 'D', name: 'イマジネーション', sub: '創造性' },
    { key: 'E', name: 'アウトプット', sub: '表現・実行する' },
];

// 各項目の点数は書籍どおり。どの項目も合計は20点
export const MIND_CYCLE_QUESTIONS = {
    A: [
        ['プライベートでもあまりハメを外すことはない。', 1],
        ['怒っている自分や悲しんでいる自分を冷静に見ているもうひとりの自分がいつもいる。', 1],
        ['相手の長所、短所やその個性の活かし方が初対面でわかる。', 3],
        ['問われるのは「ミスしたことより、どうリカバーするか」であり、それをいつも実践している。', 2],
        ['常に複数のプロジェクトや課題を並行して行い、同時に新たなアイデアを生み出している。', 4],
        ['場面によって自分が何を求められているかを感じ取る能力が高い。', 2],
        ['どんなときも、自らの美学を貫いて生きている。', 4],
        ['自分のことを嫌っている人の幸せも無条件に願い、自分を嫌うその気持ちを在りのままに受け止められる。', 3],
    ],
    B: [
        ['自分の感情を敏感にキャッチするタイプだ。', 1],
        ['海を思い描くと、波の音と潮の香りを感じることができる。', 2],
        ['「どうしたらいいか」と誰かに訊く前に、自分の心で感じれば、答えは自ずと見えてくる。', 3],
        ['「何が起こったか」ではなく、「そのとき何を感じているか」を大切に行動している。', 1],
        ['感動が溢れて、言葉にならない瞬間が多々ある。', 4],
        ['ジャンルを問わずどんな映画を観ても、必ず目頭が熱くなる。', 2],
        ['たとえ初対面であっても、言葉を交わさずに相手の揺れ動く感情をくみ取ることができる。', 3],
        ['「会って温かい人」より「離れて温かい人」を大切にしている。', 4],
    ],
    C: [
        ['仕事でもプライベートでも四六時中、やりたいことが溢れている。', 1],
        ['「気がついたらやっていた」ということが多い。', 2],
        ['自分は「〜すべきである」、「〜ねばならない」と言わない。', 3],
        ['「したいこと」を「できる！」に変えるために、わくわくしながら諦めずに実行していることがある。', 2],
        ['人生の決定権は、いつでもどんなときも自分に在る、そう思って行動する。', 1],
        ['我を忘れ、無我夢中になることが多い。', 4],
        ['「できるか／できないか」ではなく、「したいか／したくないか」で判断・行動する。', 3],
        ['「人生は、とっ散らかして生きたって構わない」、そう大胆に勇ましく生きている。', 4],
    ],
    D: [
        ['失敗しても、いつも未来のイメージが先にある。', 1],
        ['準備していなくても、企画書を素早く仕上げるのが得意。', 2],
        ['「柔らかい」「暑い」と聞いて、どこか具体的な情景を思い浮かべることができる。', 1],
        ['何事も「難しい」から面白い。「面白い」からワクワクするととらえて挑める。', 4],
        ['砂漠を歩いている自分を想像すると、のどが渇いてくる。', 3],
        ['会話の中で、相手の話している世界に自在に入り込める。', 2],
        ['自分の母親を野菜にたとえると何か？という問いにすぐに答えられる。', 3],
        ['自分は、現在「ないもの」を、未来「あるもの」と宣言できる不屈の精神を持った人間だ。', 4],
    ],
    E: [
        ['思っていることを、上手く表現できるタイプだ。', 1],
        ['誰もが「無理だ」という状況においても、まずはやってみる。', 2],
        ['リンゴについて、10分以上、笑顔で語れる。', 3],
        ['「変化を恐れない心」を持ち、何事にもチャレンジしている。', 4],
        ['言いたいことをストレートに、物怖じせずにわかりやすく伝えられる。', 1],
        ['初対面であっても、1対1で何時間でも本気の会話をすることができる。', 2],
        ['「伝える」と「伝わる」の違いについてディベート（論議）できる。', 3],
        ['日常において、喜怒哀楽を素直に表現できる人間である。', 4],
    ],
};

export const MIND_CYCLE_MAX = 20; // 各項目の満点

const STORAGE_KEY = 'mind_univ_5f_mindcycle_v1';
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
const BROWN = '#a8865a';     // 書籍の「ダイヤモンドマインド」の塗りに近い色
const BROWN_DARK = '#6e5434';
const INK = '#1a202c';

const emptyChecks = () => Object.fromEntries(MIND_CYCLE_AXES.map(a => [a.key, MIND_CYCLE_QUESTIONS[a.key].map(() => false)]));

export const scoreOf = (checks, key) =>
    MIND_CYCLE_QUESTIONS[key].reduce((sum, [, pt], i) => sum + (checks[key]?.[i] ? pt : 0), 0);

// 五角形のマインドチャート（SVG）
export function MindCycleChart({ scores, size = 420 }) {
    const padX = 140; // 左右の頂点（B・E）のラベルを置く余白
    const padY = 92;  // 上下のラベルを置く余白
    const w = size + padX * 2;
    const h = size + padY * 2;
    const cx = w / 2;
    const cy = h / 2 + 10;
    const R = size / 2;
    const pt = (i, r) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    };
    const poly = (rs) => rs.map((r, i) => pt(i, r).join(',')).join(' ');
    const rings = [5, 10, 15, 20];

    return (
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: `${w}px`, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="マインドチャート">
            {/* 目盛りの五角形 */}
            {rings.map(v => (
                <polygon key={v} points={poly(MIND_CYCLE_AXES.map(() => (R * v) / MIND_CYCLE_MAX))}
                    fill="none" stroke={v === MIND_CYCLE_MAX ? '#8a7a66' : '#cfc6b8'} strokeWidth={v === MIND_CYCLE_MAX ? 1.6 : 1}
                    strokeDasharray={v === MIND_CYCLE_MAX ? 'none' : '4 4'} />
            ))}
            {/* 軸 */}
            {MIND_CYCLE_AXES.map((a, i) => {
                const [x, y] = pt(i, R);
                return <line key={a.key} x1={cx} y1={cy} x2={x} y2={y} stroke="#cfc6b8" strokeWidth="1" strokeDasharray="4 4" />;
            })}
            {/* 目盛りの数字（A の軸の右に 10・20） */}
            {[10, 20].map(v => {
                const [x, y] = pt(0, (R * v) / MIND_CYCLE_MAX);
                return <text key={v} x={x + 8} y={y + 4} fontSize="12" fill="#9a8f80" fontFamily="var(--font-jp)">{v}</text>;
            })}
            {/* あなたのチャート */}
            <motion.polygon
                initial={{ opacity: 0, scale: 0.2 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                style={{ transformOrigin: `${cx}px ${cy}px` }}
                points={poly(MIND_CYCLE_AXES.map(a => (R * scores[a.key]) / MIND_CYCLE_MAX))}
                fill={BROWN} fillOpacity="0.72" stroke={BROWN_DARK} strokeWidth="2" strokeLinejoin="round"
            />
            {MIND_CYCLE_AXES.map((a, i) => {
                const [x, y] = pt(i, (R * scores[a.key]) / MIND_CYCLE_MAX);
                return <circle key={a.key} cx={x} cy={y} r="4" fill={BROWN_DARK} />;
            })}
            {/* 頂点のラベル */}
            {MIND_CYCLE_AXES.map((a, i) => {
                const [x, y] = pt(i, R + 26);
                const anchor = i === 0 ? 'middle' : (i === 1 || i === 2) ? 'start' : 'end';
                const dy = i === 0 ? -34 : (i === 2 || i === 3) ? 14 : -6;
                const dx = i === 2 ? -18 : i === 3 ? 18 : 0;
                return (
                    <text key={a.key} x={x + dx} y={y + dy} textAnchor={anchor} fontFamily="var(--font-jp)" fill={INK}>
                        <tspan x={x + dx} fontSize="15" fontWeight="bold" fill={BROWN_DARK}>{a.key}　{scores[a.key]}点</tspan>
                        <tspan x={x + dx} dy="20" fontSize="14" fontWeight="bold">{a.name}</tspan>
                        <tspan x={x + dx} dy="18" fontSize="12" fill="#5f5648">（{a.sub}）</tspan>
                    </text>
                );
            })}
        </svg>
    );
}

export function MindCycleWork({ onClose }) {
    const [checks, setChecks] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (saved && saved.checks) return { ...emptyChecks(), ...saved.checks };
        } catch { /* 壊れていたら最初から */ }
        return emptyChecks();
    });
    // step: 0 = はじめに, 1〜5 = A〜E, 6 = 結果
    const [step, setStep] = useState(() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')?.done ? 6 : 0; } catch { return 0; }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ checks, done: step === 6 }));
    }, [checks, step]);

    const go = (s) => {
        setStep(s);
        const el = document.getElementById('mindcycle-scroll');
        if (el) el.scrollTo({ top: 0 });
    };

    const toggle = (key, i) => setChecks(c => ({ ...c, [key]: c[key].map((v, j) => (j === i ? !v : v)) }));
    const scores = Object.fromEntries(MIND_CYCLE_AXES.map(a => [a.key, scoreOf(checks, a.key)]));

    const restart = () => { setChecks(emptyChecks()); go(0); };

    const btn = (primary) => ({
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: primary ? '12px 28px' : '10px 18px', borderRadius: '999px', cursor: 'pointer',
        fontFamily: 'var(--font-jp)', fontSize: '0.92rem', fontWeight: primary ? 'bold' : 'normal',
        background: primary ? BROWN_DARK : '#ffffff', color: primary ? '#ffffff' : INK,
        border: primary ? `1px solid ${BROWN_DARK}` : '1px solid #dee2e6',
    });

    const axis = step >= 1 && step <= 5 ? MIND_CYCLE_AXES[step - 1] : null;

    return (
        <motion.div
            key="mindcycle-page"
            id="mindcycle-scroll"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'fixed', inset: 0, zIndex: 500, background: '#f8f6f1', overflowY: 'auto', color: INK }}
        >
            <div style={{ maxWidth: '760px', margin: '0 auto', padding: '28px 20px 100px', fontFamily: 'var(--font-jp)' }}>
                <button onClick={onClose} style={{ ...btn(false), marginBottom: '24px', fontSize: '0.85rem', padding: '8px 16px' }}>
                    <ArrowLeft size={14} /> ホールに戻る
                </button>

                {/* 見出し */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ fontSize: '0.85rem', color: '#5f5648', fontWeight: 'bold', letterSpacing: '0.05em' }}>{MIND_CYCLE_SUBTITLE}</div>
                    <h2 style={{ margin: '10px 0 0', fontSize: 'clamp(1.2rem, 4.5vw, 1.6rem)', fontFamily: 'var(--font-mincho)', letterSpacing: '0.08em' }}>
                        〈 {MIND_CYCLE_TITLE} 〉
                    </h2>
                </div>

                {/* 進み具合 */}
                {step >= 1 && step <= 5 && (
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '24px' }}>
                        {MIND_CYCLE_AXES.map((a, i) => (
                            <div key={a.key} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontFamily: 'var(--font-mincho)', fontWeight: 'bold',
                                background: i + 1 === step ? BROWN_DARK : i + 1 < step ? BROWN : '#ffffff',
                                color: i + 1 <= step ? '#ffffff' : '#9a8f80',
                                border: `1px solid ${i + 1 <= step ? BROWN_DARK : '#dcd4c6'}`,
                            }}>{a.key}</div>
                        ))}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {step === 0 && (
                        <motion.div key="intro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            style={{ background: '#ffffff', border: '1px solid #e7e0d4', borderRadius: '12px', padding: 'clamp(20px, 5vw, 36px)', lineHeight: 2 }}>
                            <p style={{ margin: '0 0 12px' }}>◆ 自分に当てはまる項目をチェックしてください。</p>
                            <p style={{ margin: '0 0 12px' }}>◆ A〜E の各項目ごとに合計点数を出し、あなたの現在のマインドチャートを完成させます。</p>
                            <p style={{ margin: '0 0 28px', color: '#5f5648', fontSize: '0.9rem' }}>
                                潜在能力を発揮するために必要な5つのマインド力、［マインド・ビューポイント］［インプット］［want］［イマジネーション］［アウトプット］を、五角形のチャートで表します。
                            </p>
                            <div style={{ textAlign: 'center' }}>
                                <button onClick={() => go(1)} style={btn(true)}>はじめる <ChevronRight size={16} /></button>
                            </div>
                        </motion.div>
                    )}

                    {axis && (
                        <motion.div key={axis.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                            <div style={{ background: '#ffffff', border: '1px solid #e7e0d4', borderRadius: '12px', padding: 'clamp(16px, 4vw, 28px)' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', borderBottom: '1px solid #b9ad9a', paddingBottom: '6px', marginBottom: '14px' }}>
                                    <span style={{ fontFamily: 'var(--font-mincho)', fontSize: '3rem', lineHeight: 1, color: '#9a8f80' }}>{axis.key}</span>
                                </div>
                                {MIND_CYCLE_QUESTIONS[axis.key].map(([text, pt], i) => {
                                    const on = checks[axis.key][i];
                                    return (
                                        <label key={i} style={{
                                            display: 'flex', alignItems: 'flex-start', gap: '12px',
                                            padding: '12px 10px', borderRadius: '8px', cursor: 'pointer',
                                            background: on ? '#f4ece0' : 'transparent',
                                            borderBottom: i < 7 ? '1px dotted #e0d8ca' : 'none',
                                            transition: 'background 0.2s',
                                        }}>
                                            <input type="checkbox" checked={on} onChange={() => toggle(axis.key, i)}
                                                style={{ width: '20px', height: '20px', marginTop: '3px', accentColor: BROWN_DARK, flexShrink: 0, cursor: 'pointer' }} />
                                            <span style={{ flex: 1, lineHeight: 1.8, fontSize: '0.95rem' }}>{CIRCLED[i]}{text}</span>
                                            <span style={{ flexShrink: 0, fontSize: '0.85rem', color: '#7a6f60', marginTop: '3px' }}>（{pt}点）</span>
                                        </label>
                                    );
                                })}
                                <div style={{ textAlign: 'right', marginTop: '14px', fontSize: '1.05rem' }}>
                                    {axis.key} 合計 <span style={{ display: 'inline-block', minWidth: '48px', textAlign: 'center', borderBottom: `2px solid ${INK}`, fontWeight: 'bold', fontSize: '1.3rem' }}>{scores[axis.key]}</span> 点
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                                <button onClick={() => go(step - 1)} style={btn(false)}><ChevronLeft size={16} /> 戻る</button>
                                <button onClick={() => go(step + 1)} style={btn(true)}>
                                    {step === 5 ? 'マインドチャートを見る' : `次へ（${MIND_CYCLE_AXES[step].key}）`} <ChevronRight size={16} />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 6 && (() => {
                        const total = MIND_CYCLE_AXES.reduce((sum, a) => sum + scores[a.key], 0);
                        return (
                            <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                <div style={{ background: '#ffffff', border: '1px solid #e7e0d4', borderRadius: '12px', padding: 'clamp(12px, 4vw, 28px)' }}>
                                    <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                                        <span style={{ display: 'inline-block', background: BROWN, color: '#fff', fontWeight: 'bold', padding: '6px 28px', borderRadius: '6px', letterSpacing: '0.08em' }}>
                                            あなたのマインドチャート
                                        </span>
                                    </div>
                                    <MindCycleChart scores={scores} />
                                    <div style={{ textAlign: 'center', margin: '4px 0 20px', fontSize: '0.95rem' }}>
                                        合計 <b style={{ fontSize: '1.25rem' }}>{total}</b> / {MIND_CYCLE_MAX * 5} 点
                                    </div>
                                    <div style={{ marginTop: '20px', padding: '16px 18px', background: '#f6f1e8', borderRadius: '8px', lineHeight: 2, fontSize: '0.9rem', color: '#3d362c' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '4px', color: BROWN_DARK }}>最もクリエイティブなマインドであるダイヤモンドマインド</div>
                                        大きくきれいなダイヤモンド型が理想です。5つのマインド力にバランスよく磨きをかけ、潜在能力を発揮して、マインドマスターを目指しましょう。
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '24px' }}>
                                    <button onClick={() => go(5)} style={btn(false)}><ChevronLeft size={16} /> 回答を見直す</button>
                                    <button onClick={restart} style={btn(false)}><RotateCcw size={15} /> 最初からやり直す</button>
                                </div>
                            </motion.div>
                        );
                    })()}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
