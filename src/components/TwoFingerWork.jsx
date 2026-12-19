import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

// 2F のワーク「2本の指で見るワーク」（書籍 p.128〜130「マインド・ビューポイントの体感トレーニング1」）
// はじめの文章 → 1〜9 の手順を3秒ごとに自動で切り替えて見せる → しめくくりの文章

export const TWO_FINGER_TITLE = '2本の指で見るワーク';
export const TWO_FINGER_SUBTITLE = 'マインド・ビューポイントの体感トレーニング1';

const STEP_SECONDS = 3; // 1つの手順を見せる秒数

// image: あとでイラストを入れる場所。import した画像を入れると、点線の枠の代わりにその画像が出る
//   例) import step1 from '../assets/two_finger_1.png';  →  { image: step1, text: ... }
const STEPS = [
    { image: null, text: '目の前に自分の右腕をまっすぐ伸ばして、右手の人指し指を立て、見つめます。' },
    { image: null, text: '次に左腕もまっすぐ伸ばして、同様にします。両腕は肩幅ぐらい広げて伸ばします。' },
    { image: null, text: '右の人指し指に視線を移し、左の人指し指はそのままに、視界から消えるところまで移動させます。' },
    { image: null, text: '左の人指し指は視界から消えましたが、右の人指し指はしっかりと見えています。' },
    { image: null, text: '両腕を最初と同じように肩幅の位置に戻して、視線を左右の人指し指の真ん中に置きます。' },
    { image: null, text: '右と左の人指し指を合わせ、次に両方の人指し指をだんだん左右に広げていきます。' },
    { image: null, text: 'そのとき両方の指を同時に見つめながら視界から消えるぎりぎりまで移動します。' },
    { image: null, text: '両方の指が見える範囲内で、指を左右に広げたり、近づけたり、離したりしてみてください。' },
    { image: null, text: '左右どちらもはっきりとは見えていないけれども、どちらもなんとなく見えている。その感覚を繰り返し体感していきます。' },
];

const INK = '#2a2a2a';
const ACCENT = '#8a6a3c'; // 書籍の見出しの金茶色に合わせる
const PAPER = '#fbf9f4';

const btn = (primary) => ({
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: primary ? '12px 28px' : '10px 18px', borderRadius: '999px', cursor: 'pointer',
    fontFamily: 'var(--font-jp)', fontSize: '0.92rem', fontWeight: primary ? 'bold' : 'normal',
    background: primary ? ACCENT : '#ffffff', color: primary ? '#ffffff' : INK,
    border: primary ? `1px solid ${ACCENT}` : '1px solid #dee2e6',
});

const card = {
    background: '#ffffff', border: '1px solid #ebe4d6', borderRadius: '12px',
    padding: 'clamp(20px, 5vw, 36px)', lineHeight: 2.1, fontSize: '0.98rem',
};

// 手順のスライド（3秒ごとに自動で次へ）
function StepSlides({ onFinish }) {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [runKey, setRunKey] = useState(0); // 進み具合のバーを最初から動かし直すためのキー
    const timer = useRef(null);
    const isLast = index === STEPS.length - 1;

    useEffect(() => {
        clearTimeout(timer.current);
        if (playing && !isLast) {
            timer.current = setTimeout(() => setIndex(i => i + 1), STEP_SECONDS * 1000);
        }
        if (isLast) setPlaying(false);
        return () => clearTimeout(timer.current);
    }, [index, playing, isLast, runKey]);

    const goTo = (i) => { setIndex(Math.max(0, Math.min(STEPS.length - 1, i))); setRunKey(k => k + 1); };
    const restart = () => { setIndex(0); setPlaying(true); setRunKey(k => k + 1); };
    const step = STEPS[index];

    return (
        <div>
            {/* 進み具合（1〜9） */}
            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '18px' }}>
                {STEPS.map((_, i) => (
                    <button key={i} onClick={() => goTo(i)} aria-label={`手順${i + 1}`} style={{
                        width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', padding: 0,
                        fontFamily: 'var(--font-mincho)', fontWeight: 'bold', fontSize: '0.85rem',
                        background: i === index ? ACCENT : i < index ? '#cdb892' : '#ffffff',
                        color: i <= index ? '#ffffff' : '#a59a88',
                        border: `1px solid ${i <= index ? ACCENT : '#ddd4c4'}`,
                    }}>{i + 1}</button>
                ))}
            </div>

            <div style={{ ...card, padding: 'clamp(16px, 4vw, 28px)', overflow: 'hidden' }}>
                <AnimatePresence mode="wait">
                    <motion.div key={index}
                        initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.35 }}
                    >
                        {/* イラストの場所 */}
                        <div style={{
                            width: '100%', height: 'min(34vh, 56vw, 360px)', borderRadius: '10px', overflow: 'hidden', // 文が画面の下に隠れないよう高さを抑える
                            background: step.image ? '#ffffff' : '#f6f2ea',
                            border: step.image ? 'none' : '2px dashed #d8ccb6',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            {step.image ? (
                                <img src={step.image} alt={`手順${index + 1}のイラスト`} draggable={false}
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            ) : (
                                <span style={{ color: '#b3a68f', fontSize: '0.9rem', letterSpacing: '0.1em' }}>イラスト（手順{index + 1}）</span>
                            )}
                        </div>

                        {/* 手順の文 */}
                        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', marginTop: '20px', minHeight: '6.6em' }}>
                            <span style={{ fontFamily: 'var(--font-mincho)', fontSize: '2.2rem', lineHeight: 1, color: ACCENT, flexShrink: 0 }}>{index + 1}</span>
                            <p style={{ margin: 0, lineHeight: 1.9, fontSize: 'clamp(0.98rem, 3.6vw, 1.12rem)', fontFamily: 'var(--font-mincho)' }}>{step.text}</p>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* 次の手順に切り替わるまでのバー */}
                <div style={{ height: '3px', background: '#efe9dd', borderRadius: '2px', marginTop: '16px', overflow: 'hidden' }}>
                    {playing && !isLast && (
                        <motion.div key={`${index}-${runKey}`}
                            initial={{ width: '0%' }} animate={{ width: '100%' }}
                            transition={{ duration: STEP_SECONDS, ease: 'linear' }}
                            style={{ height: '100%', background: ACCENT }} />
                    )}
                </div>
            </div>

            {/* 操作 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
                <button onClick={() => goTo(index - 1)} disabled={index === 0} style={{ ...btn(false), opacity: index === 0 ? 0.4 : 1 }}>
                    <ChevronLeft size={16} /> 前へ
                </button>
                {isLast ? (
                    <button onClick={restart} style={btn(false)}><RotateCcw size={15} /> もう一度</button>
                ) : (
                    <button onClick={() => { setPlaying(p => !p); setRunKey(k => k + 1); }} style={btn(false)}>
                        {playing ? <><Pause size={15} /> 一時停止</> : <><Play size={15} /> 再生</>}
                    </button>
                )}
                {isLast ? (
                    <button onClick={onFinish} style={btn(true)}>ワークを終える <ChevronRight size={16} /></button>
                ) : (
                    <button onClick={() => goTo(index + 1)} style={btn(false)}>次へ <ChevronRight size={16} /></button>
                )}
            </div>
        </div>
    );
}

export function TwoFingerWork({ onClose }) {
    // phase: 'intro' はじめの文章 / 'steps' 手順 / 'outro' しめくくり
    const [phase, setPhase] = useState('intro');
    const go = (p) => {
        setPhase(p);
        document.getElementById('twofinger-scroll')?.scrollTo({ top: 0 });
    };

    return (
        <motion.div
            id="twofinger-scroll"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ position: 'fixed', inset: 0, zIndex: 500, background: PAPER, overflowY: 'auto', color: INK }}
        >
            <div style={{ maxWidth: '720px', margin: '0 auto', padding: '28px 20px 100px', fontFamily: 'var(--font-jp)' }}>
                <button onClick={onClose} style={{ ...btn(false), marginBottom: '24px', fontSize: '0.85rem', padding: '8px 16px' }}>
                    <ArrowLeft size={14} /> 部屋に戻る
                </button>

                {/* 見出し（書籍と同じく、上に小見出し・下に大きくタイトル） */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ fontSize: 'clamp(0.8rem, 3vw, 0.95rem)', color: ACCENT, fontWeight: 'bold', letterSpacing: '0.06em' }}>{TWO_FINGER_SUBTITLE}</div>
                    <h2 style={{ margin: '8px 0 0', fontSize: 'clamp(1.4rem, 5.5vw, 2rem)', fontFamily: 'var(--font-mincho)', letterSpacing: '0.08em' }}>
                        {TWO_FINGER_TITLE}
                    </h2>
                </div>

                <AnimatePresence mode="wait">
                    {phase === 'intro' && (
                        <motion.div key="intro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <div style={{ ...card, fontFamily: 'var(--font-mincho)' }}>
                                <p style={{ margin: '0 0 1.2em' }}>
                                    人間の脳は、何かを見ようとした瞬間、それ以外のものを見逃すのが特徴です。見逃したものを探そうとすると、今度はいままで見ていたものを見失います。意識したもの以外はすべて存在しなくなるというのは、人間がもともと2つのものを同時に見ることができないことに起因しています。
                                </p>
                                <p style={{ margin: '0 0 1.2em' }}>
                                    ここで重要なことは、意識できていない「何か」との無自覚な関係こそが、むしろ自分の未来を動かしている、ということです。そのことをほとんどの人は知り得ていません。このつかみどころのない特性を体得できるとどうなるか。［マインド・ビューポイント］は高まり、潜在意識にアクセスできます。
                                </p>
                                <p style={{ margin: 0 }}>
                                    それでは実際に、ワークをして体験してみましょう。<br />
                                    心の視点、［マインド・ビューポイント］を引き上げるとは、どんな感覚か。これは簡単に体感できるワークの1つです。
                                </p>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: '28px' }}>
                                <button onClick={() => go('steps')} style={btn(true)}>ワークをはじめる <ChevronRight size={16} /></button>
                                <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#8a8070' }}>1〜9の手順が{STEP_SECONDS}秒ごとに切り替わります</div>
                            </div>
                        </motion.div>
                    )}

                    {phase === 'steps' && (
                        <motion.div key="steps" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <StepSlides onFinish={() => go('outro')} />
                        </motion.div>
                    )}

                    {phase === 'outro' && (
                        <motion.div key="outro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <div style={{ ...card, fontFamily: 'var(--font-mincho)' }}>
                                <p style={{ margin: '0 0 1.2em' }}>
                                    このふんわりと、ぼんやりと見えているという感覚、これこそが［マインド・ビューポイント］の視座の体感です。両手の人指し指を横に広げ続ければ、両方とも見えなくなる。片手の指だけしっかりと見ようとすると、もう一方は見えなくなる。目の前に両手を移動すれば両指が見られる。ところが、視点を引き上げると、左右に広げた両指が同時に、ぼんやりと見えるようになります。潜在意識に通じる曖昧な意識を生み出すからです。
                                </p>
                                <p style={{ margin: '0 0 1.2em' }}>
                                    ぜひ何度も試してみてください。最初はわからなくても、「あっ」と体感につながる瞬間が必ず訪れます。「わからない」→「感じられる」を繰り返すことが、体感トレーニングのベースです。
                                </p>
                                <p style={{ margin: 0 }}>
                                    このワークは、潜在的な力を引き出す礎となります。このトレーニングで視点を引き上げ続ければ、<b>複数のことを同時に見られるようになります</b>。物理空間からどれだけ自由になるか。その自由を獲得するためのワークといえます。
                                </p>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '24px' }}>
                                <button onClick={() => go('steps')} style={btn(false)}><RotateCcw size={15} /> もう一度ワークをする</button>
                                <button onClick={onClose} style={btn(true)}>部屋に戻る</button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
