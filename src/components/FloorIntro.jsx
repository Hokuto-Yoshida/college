import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EntranceDoor } from './EntranceDoor';

import imgBg from '../assets/entrance_lobby.png';
import introOpening from '../assets/intro_opening.png'; // イントロと同じ画像。一度だけ出してそのまま残す
import { floorLabel } from '../data/floors';

// 上下の端をぼかすマスク（イントロ/本館導入と同じ）
const MASK = 'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)';

const processMap = {
    '7F': { num: 7, viewpoint: '地球視点', action: '地球を動かす' },
    '6F': { num: 6, viewpoint: '空視点',   action: '時代を動かす' },
    '5F': { num: 5, viewpoint: '鳥視点',   action: '社会を動かす' },
    '4F': { num: 4, viewpoint: '高層階',   action: '潜在意識を動かす' },
    '3F': { num: 3, viewpoint: '中層階',   action: '他者を動かす' },
    '2F': { num: 2, viewpoint: '低層階',   action: '自分を動かす' },
    '1F': { num: 1, viewpoint: '地上階',   action: '自分を知る' },
    '0F': { num: 0, viewpoint: '境界層',   action: '自分を知らない' },
    'B1': { num: -1, viewpoint: '地下階',  action: '自分を見失う' },
};

export const FloorIntro = ({ floor, onEnter }) => {
    const { scrollYProgress } = useScroll();
    const proc = processMap[floor.id] ?? { num: '?', viewpoint: '', action: '' };
    // 0階は資料（スライド）どおりの専用の文章を出す。最後の見出しは「0階／原点の間」（floor.title）
    const is0F = floor.id === '0F';
    // フロア内と同じく、スクロール終盤で背景をアップ
    const bgScale = useTransform(scrollYProgress, [0.7, 1.0], [1, 2.4]);

    // 他の階（2F〜7F）と同じく、0→0.5→1→1.5→1→0.5→0 の段階で出ては消える
    const mistOpacity = useTransform(scrollYProgress,
        [0, 1/6, 2/6, 3/6, 4/6, 5/6, 1.0],
        [0, 0.5, 1,   1.5, 1,   0.5, 0]
    );
    // opacityは1が上限なので、白幕は色を0.3→0.45に濃くしておき、1.5段階目まで表現する
    const whiteOpacity = useTransform(mistOpacity, v => v / 1.5);
    const imageOpacity = useTransform(mistOpacity, v => Math.min(v, 1));

    const textStyle = {
        maxWidth: '800px',
        width: '100%',
        padding: '50px 20px',
        textAlign: 'center',
        fontSize: 'clamp(0.9rem, 2vw, 1.2rem)',
        color: '#ffffff',
        fontFamily: 'var(--font-jp)',
        textShadow: '0 2px 12px rgba(0,0,0,0.8)',
        letterSpacing: '0.1em',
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

    return (
        <div style={{ background: '#000', minHeight: '100vh', position: 'relative' }}>
            {/* 背景 */}
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '100vh', overflow: 'hidden', zIndex: 0 }}>
                <motion.div style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `url(${imgBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    scale: bgScale,
                    transformOrigin: '52% 50%',
                }} />
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to bottom, transparent, rgba(5,10,20,0.4))',
                    zIndex: 2,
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

            {/* 靄（白幕）: 2F〜7Fと同じく、スクロールに合わせて出ては消える */}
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

            {/* スクロールコンテンツ */}
            <div style={{ position: 'relative', zIndex: 10, paddingTop: '15vh', paddingBottom: '6vh' }}>{/* 最後の見出し（〇階・タイトル）が、スマホで2行になっても画面の上で切れないよう下の余白を控えめに */}

                {is0F ? (
                    <>
                        {/* 0階 Section 1 */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={lineStyle}>言葉との出会いが、心の扉を開く。</p>
                                    <p style={lineStyle}>活字を通して気づきや発見が生まれ、</p>
                                    <p style={lineStyle}>自分の内なる世界へと導かれていく。</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* 0階 Section 2 */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={lineStyle}>心に響く言葉が潜在意識を揺さぶり、</p>
                                    <p style={lineStyle}>まだ知らない自分を呼び覚ます。</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* 0階 Section 3: プロセス */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={{ ...lineStyle, fontWeight: 'bold', fontSize: '1.2em' }}>
                                        マインドプロセス0：境界線
                                    </p>
                                    <br />
                                    <p style={lineStyle}>自分を知らない——</p>
                                    <p style={lineStyle}>内なる可能性に気づき、</p>
                                    <p style={lineStyle}>基底の力を最大限に引き出す場所。</p>
                                </div>
                            </div>
                        </motion.div>
                    </>
                ) : (
                    <>
                        {/* Section 1: フロアテーマ */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={lineStyle}>{floor.description}</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Section 2: subtitle */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={lineStyle}>{floor.subtitle}</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Section 3: プロセス */}
                        <motion.div style={sectionStyle}>
                            <div style={textStyle}>
                                <div style={blockStyle}>
                                    <p style={{ ...lineStyle, fontWeight: 'bold', fontSize: '1.2em' }}>
                                        マインドプロセス{proc.num}：{proc.viewpoint}
                                    </p>
                                    <br />
                                    <p style={lineStyle}>{proc.action}——</p>
                                    <p style={lineStyle}>{floor.domain}の力を最大限に引き出す場所。</p>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}

                {/* Section 4: フロア番号 */}
                <motion.div style={sectionStyle}>
                    <div style={textStyle}>
                        <div style={blockStyle}>
                            <p style={{ ...lineStyle, fontSize: '2em', fontWeight: 'bold', color: floor.color }}>
                                {floorLabel(floor.id)}
                            </p>
                            <p style={{ ...lineStyle, fontSize: '1.5em', fontWeight: 'bold' }}>
                                {floor.title}
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <EntranceDoor scrollYProgress={scrollYProgress} label={`${floorLabel(floor.id)}のフロアへ進む`} onEnter={onEnter} />
        </div>
    );
};
