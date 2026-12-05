import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EntranceDoor } from './EntranceDoor';

import imgHallway from '../assets/entrance_lobby.png'; // 7F intro背景（切り替わらない固定背景）
import introOpening from '../assets/intro_opening.png'; // イントロと同じ画像。一度だけ出してそのまま残す

// 上下の端をぼかすマスク（イントロ/本館導入と同じ）
const MASK = 'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)';

const textContainerStyle = {
    maxWidth: '800px',
    width: '100%',
    padding: '50px 20px',
    textAlign: 'center',
    fontSize: 'clamp(0.9rem, 2vw, 1.2rem)',
    color: '#ffffff',
    fontFamily: 'var(--font-jp)',
    textShadow: '0 2px 12px rgba(0,0,0,0.8)',
    letterSpacing: '0.1em'
};

const blockStyle = { marginBottom: '7rem' };
const lineStyle = { margin: 0, lineHeight: 4.0 };

const sectionStyle = {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    marginBottom: '35vh',
};

export const Floor7Intro = ({ onEnter }) => {
    // エントランス（FloorIntro）と同じく、スクロールに合わせて靄が出ては消える
    const { scrollYProgress } = useScroll();
    const mistOpacity = useTransform(scrollYProgress,
        [0, 1/6, 2/6, 3/6, 4/6, 5/6, 1.0],
        [0, 0.5, 1,   1.5, 1,   0.5, 0]
    );
    // opacityは1が上限なので、白幕は色を0.3→0.45に濃くしておき、1.5段階目まで表現する
    const whiteOpacity = useTransform(mistOpacity, v => v / 1.5);
    const imageOpacity = useTransform(mistOpacity, v => Math.min(v, 1));
    // フロア内と同じく、スクロール終盤で背景をアップ
    const bgScale = useTransform(scrollYProgress, [0.7, 1.0], [1, 2.4]);

    return (
        <div style={{ background: '#000', minHeight: '100vh', position: 'relative' }}>
            {/* Fixed Background（切り替わらない固定背景） */}
            <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0 }}>
                <motion.div style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `url(${imgHallway})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    scale: bgScale,
                    transformOrigin: '52% 50%',
                }} />
                {/* 視認性向上のためのグラデーションオーバーレイ */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to bottom, transparent, rgba(5, 10, 20, 0.4))',
                }} />
            </div>

            {/* opening image: 靄と同じく、スクロールに合わせて出ては消える */}
            <motion.div
                style={{
                    position: 'fixed', inset: 0, zIndex: 1,
                    pointerEvents: 'none',
                    backgroundImage: `url(${introOpening})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: imageOpacity,
                }}
            />

            {/* 靄（白幕）: エントランスと同じく、スクロールに合わせて出ては消える */}
            <motion.div
                style={{
                    position: 'fixed', inset: 0, zIndex: 2,
                    pointerEvents: 'none',
                    background: 'rgba(255, 255, 255, 0.45)',
                    maskImage: MASK,
                    WebkitMaskImage: MASK,
                    opacity: whiteOpacity,
                }}
            />

            {/* Scrolling Content Panels */}
            <div style={{ position: 'relative', zIndex: 10, paddingTop: '15vh', paddingBottom: '6vh' }}>{/* 最後の見出し（〇階・タイトル）が、スマホで2行になっても画面の上で切れないよう下の余白を控えめに */}

                {/* Section 1 */}
                <div style={sectionStyle}>
                    <div style={textContainerStyle}>
                        <div style={blockStyle}>
                            <p style={lineStyle}>「自分」を超え、世界と響き合う。</p>
                            <p style={lineStyle}>——潜在意識の最深部で、<br />真の「自分軸」が完成する。</p>
                        </div>
                    </div>
                </div>

                {/* Section 2 */}
                <div style={sectionStyle}>
                    <div style={textContainerStyle}>
                        <div style={blockStyle}>
                            <p style={lineStyle}>思考やエゴをすべて削ぎ落としたとき、<br />心に現れるのは「空っぽ」な自分ではありません。</p>
                            <p style={lineStyle}>そこにあるのは、宇宙のように無限に広がる、<br />あなたの潜在能力そのものです。</p>
                        </div>
                    </div>
                </div>

                {/* Section 3 */}
                <div style={sectionStyle}>
                    <div style={textContainerStyle}>
                        <div style={blockStyle}>
                            <p style={lineStyle}>目の前の執着（重力）から自由になり、<br />広い視座で未来を見渡すとき、</p>
                            <p style={lineStyle}>「私」という小さな枠組みは消え、<br />社会や地球と分かちがたくつながる。</p>
                        </div>
                    </div>
                </div>

                {/* Section 4 */}
                <div style={sectionStyle}>
                    <div style={textContainerStyle}>
                        <div style={blockStyle}>
                            <p style={{ ...lineStyle, fontWeight: 'bold', fontSize: '1.2em' }}>マインドプロセス7：自己超越（Self-Transcendence）</p>
                            <br />
                            <p style={lineStyle}>ひとつの企業が繁栄し、世界が潤い、地球が持続していく。</p>
                            <p style={lineStyle}>すべてが調和する「共生の未来」を、ここから描き出しましょう。</p>
                        </div>
                    </div>
                </div>

                {/* Section 5 */}
                <div style={sectionStyle}>
                    <div style={textContainerStyle}>
                        <div style={blockStyle}>
                            <p style={{ ...lineStyle, fontSize: '2em', fontWeight: 'bold', color: 'var(--floor-7)' }}>7階</p>
                            <p style={{ ...lineStyle, fontSize: '1.5em', fontWeight: 'bold' }}>地球を動かす</p>
                        </div>
                    </div>
                </div>

            </div>

            <EntranceDoor scrollYProgress={scrollYProgress} label="7階のフロアへ進む" onEnter={onEnter} />
        </div>
    );
};
