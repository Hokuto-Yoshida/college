import React, { useEffect } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

// JSX の <motion.div> だと、このプロジェクトの ESLint 設定が motion を「使っていない」と誤検出するため、名前を付けて使う
const MotionDiv = motion.div;

// スクロールで文字や画像が流れる画面（エントランス・本館の入り口・各階の入り口）の下に出す
// 「下にスクロールしてください」の案内。0F の本棚の「スクロールして本棚へ」と同じ見た目。
// 少しスクロールしたら（画面の高さの3割ほどで）消える。
export function ScrollHint({ label = '下にスクロールしてください' }) {
    const scrollY = useMotionValue(typeof window !== 'undefined' ? window.scrollY : 0);
    const fadeEnd = typeof window !== 'undefined' ? window.innerHeight * 0.3 : 300;
    const opacity = useTransform(scrollY, [0, fadeEnd], [1, 0]);

    useEffect(() => {
        const onScroll = () => scrollY.set(window.scrollY);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, [scrollY]);

    return (
        <MotionDiv style={{
            position: 'fixed', left: 0, right: 0, bottom: '28px', zIndex: 50, pointerEvents: 'none',
            display: 'flex', justifyContent: 'center', opacity,
        }}>
            <MotionDiv
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                    color: 'white', fontFamily: 'var(--font-jp)', fontSize: '0.85rem', letterSpacing: '0.1em',
                    textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                    // 明るい写真や白い靄の上でも読めるよう、うっすら暗い地を敷く
                    padding: '8px 20px 6px', borderRadius: '18px',
                    background: 'rgba(30,22,14,0.38)', backdropFilter: 'blur(4px)',
                }}
            >
                {label}
                <ChevronRight size={20} style={{ transform: 'rotate(90deg)' }} />
            </MotionDiv>
        </MotionDiv>
    );
}
