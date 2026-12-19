import React, { useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { BookOpen, AlertTriangle } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
// Vite: `?url` gives us the built worker file's final URL so pdf.js can load it in a Worker.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// react-pageflip（page-flip）は forwardRef で渡したルート要素そのものを内部で
// クローン/差し替えして扱うため、ルートに直接背景などを指定すると失われることがある。
// ルートは素の入れ物にし、見た目は内側のdivに持たせることで回避する。

// page-flip には右綴じ（右から左へ読む本）の設定が無いため、本全体を左右反転して
// めくる向きを逆にし、各ページの中身だけをもう一度反転して元の向きに戻している。
// 反転はページ要素の直下ではなく、もう一段内側の要素に掛ける。page-flip はページ要素を
// 3D（preserve-3d）で回して裏面を隠すため、直下の要素に transform があると独立した面として
// 扱われ、表紙をめくるときに表と裏が同時に見えてしまう。
const MIRROR = 'scaleX(-1)';
const FILL = { width: '100%', height: '100%' };

// 反転表示に合わせて、クリック/ドラッグ位置の判定も左右反転させる
const mirrorPointer = (pageFlip) => {
    const ui = pageFlip?.getUI?.();
    if (!ui || ui.__mirrored) return;
    ui.getMousePos = (x, y) => {
        const rect = ui.getDistElement().getBoundingClientRect();
        return { x: rect.right - x, y: y - rect.top };
    };
    ui.__mirrored = true;
};

// 本文ページに重ねる透かし文字。見開きで左のページに「Asami」、右のページに「Kuru」を出す
// （右綴じなので、PDFの奇数ページが右、偶数ページが左になる）。
// 見本のスクリーンショットを画素単位で測った値に合わせている:
//   フォント Arial（見本の Bold より少し細く、という指定で Bold と標準の中間の太さ） / 文字の大きさ ページ幅の29% / 白地に対して約9%の灰色
//   ベースライン（文字の下端）はページ上端から88.5%の位置（ページの下寄り）
//   文字の箱の中心は 左「Asami」がページ幅の49.7%（ほぼ真ん中）、右「Kuru」が56%（少し右寄り）
const WM_FONT_SIZE = 29; // cqw（ページ幅に対する%）
const WM_ASCENT = 0.8465; // line-height:1 の Arial で、行の上端からベースラインまで（em）
const WM_STROKE = 0.03; // 標準の太さに足すふちの幅（em）。大きくすると太く、0で Arial の標準の太さ
const Watermark = ({ pageNumber }) => {
    const isRight = pageNumber % 2 === 1;
    return (
        <div
            aria-hidden="true"
            style={{
                position: 'absolute',
                left: isRight ? '56%' : '49.7%',
                top: `calc(88.5% - ${WM_ASCENT * WM_FONT_SIZE}cqw)`,
                transform: 'translateX(-50%)',
                // 太さ: Arial は標準(400)と太字(700)しかないため、標準に同じ色のふちを足して、その中間の太さにしている。
                // 半透明の色だとふちと文字の重なりが濃く出るので、不透明の灰色を「乗算」で重ねる
                // （白地では9%の黒を重ねたのと同じ濃さになり、本文の黒い文字の上では黒のまま）
                fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif', fontWeight: 400,
                fontSize: `${WM_FONT_SIZE}cqw`, lineHeight: 1,
                color: 'rgb(232,232,232)',
                WebkitTextStroke: `${WM_STROKE}em rgb(232,232,232)`,
                mixBlendMode: 'multiply',
                pointerEvents: 'none', userSelect: 'none', whiteSpace: 'nowrap',
            }}
        >
            {isRight ? 'Kuru' : 'Asami'}
        </div>
    );
};

// 本文ページ（PDFの1ページをcanvasでレンダリングした画像）
const PdfPage = React.forwardRef(({ imageUrl, pageNumber }, ref) => (
    <div ref={ref} style={FILL}>
        <div style={{ ...FILL, overflow: 'hidden' }}>
            <div style={{ background: '#fdfaf2', ...FILL, overflow: 'hidden', transform: MIRROR, position: 'relative', containerType: 'size' }}>
                <img
                    src={imageUrl}
                    alt={`page ${pageNumber}`}
                    draggable={false}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', userSelect: 'none' }}
                />
                <Watermark pageNumber={pageNumber} />
            </div>
        </div>
    </div>
));

// 表紙ページ。cover（表紙の見た目）を渡されたらそれを出し、なければ無地の表紙にタイトルを書く
const CoverPage = React.forwardRef(({ title, cover }, ref) => (
    <div ref={ref} style={FILL}>
        <div style={{ ...FILL, overflow: 'hidden' }}>
        {cover ? (
            <div style={{ ...FILL, transform: MIRROR }}>{cover}</div>
        ) : (
        <div
            style={{
                width: '100%', height: '100%', boxSizing: 'border-box',
                background: 'linear-gradient(160deg, #223324 0%, #10190f 100%)',
                border: '10px solid #0c130c',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '12%', position: 'relative',
                transform: MIRROR,
            }}
        >
            <div style={{ position: 'absolute', inset: '6%', border: '1.5px solid rgba(212,175,55,0.55)' }} />
            <h2 style={{
                margin: 0, color: '#d4af37', textAlign: 'center', fontFamily: 'var(--font-jp)',
                fontSize: 'clamp(1rem, 4vw, 1.4rem)', lineHeight: 1.9, letterSpacing: '0.05em',
                textShadow: '0 1px 2px rgba(0,0,0,0.6)',
            }}>
                {title}
            </h2>
        </div>
        )}
        </div>
    </div>
));

/**
 * 長いPDFを本のようにページめくりで見せるビューア。
 * pdf.js でページを画像化 → react-pageflip で表示。
 */
// cover: 最初の表紙に出す見た目（省略すると無地の表紙にタイトル）
export function PdfFlipBook({ pdfUrl, title = '', cover = null }) {
    const [pages, setPages] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [error, setError] = useState('');
    const [pageSize, setPageSize] = useState({ width: 420, height: 594 });
    const bookRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        setStatus('loading');
        setPages([]);
        setProgress(0);
        setError('');

        (async () => {
            try {
                const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
                loadingTask.onProgress = (p) => {
                    if (p.total && !cancelled) setProgress(Math.round((p.loaded / p.total) * 40));
                };
                const pdf = await loadingTask.promise;
                if (cancelled) return;

                const numPages = pdf.numPages;
                setTotalPages(numPages);

                const rendered = [];
                for (let i = 1; i <= numPages; i++) {
                    if (cancelled) return;
                    const page = await pdf.getPage(i);
                    const viewport = page.getViewport({ scale: 2 });
                    if (i === 1) {
                        setPageSize({ width: viewport.width / 2, height: viewport.height / 2 });
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    const ctx = canvas.getContext('2d');
                    await page.render({ canvasContext: ctx, viewport }).promise;
                    rendered.push(canvas.toDataURL('image/jpeg', 0.85));
                    if (!cancelled) setProgress(40 + Math.round((i / numPages) * 60));
                }

                if (!cancelled) {
                    setPages(rendered);
                    setStatus('ready');
                }
            } catch (e) {
                if (!cancelled) {
                    setError(e?.message || 'PDFの読み込みに失敗しました');
                    setStatus('error');
                }
            }
        })();

        return () => { cancelled = true; };
    }, [pdfUrl]);

    if (status === 'error') {
        return (
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                height: '40vh', color: '#fff', fontFamily: 'var(--font-jp)', textAlign: 'center', gap: 12,
            }}>
                <AlertTriangle size={32} color="#f87171" />
                <div>本の読み込みに失敗しました</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{error}</div>
            </div>
        );
    }

    if (status === 'loading') {
        return (
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                height: '40vh', color: '#fff', fontFamily: 'var(--font-jp)',
            }}>
                <BookOpen size={36} color="#d4af37" style={{ marginBottom: 16 }} />
                <div>本を読み込んでいます… {progress}%</div>
                {totalPages > 0 && (
                    <div style={{ fontSize: '0.8rem', opacity: 0.65, marginTop: 8 }}>
                        {pages.length}/{totalPages} ページ
                    </div>
                )}
            </div>
        );
    }

    return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '100%', height: '100%',
            transform: MIRROR,
        }}>
            <HTMLFlipBook
                ref={bookRef}
                width={pageSize.width}
                height={pageSize.height}
                size="stretch"
                minWidth={260}
                maxWidth={1400}
                minHeight={368}
                maxHeight={1980}
                showCover
                maxShadowOpacity={0.5}
                flippingTime={700}
                onInit={(e) => mirrorPointer(e?.object ?? bookRef.current?.pageFlip())}
                onUpdate={(e) => mirrorPointer(e?.object ?? bookRef.current?.pageFlip())}
                className="pdf-flipbook"
                style={{ margin: '0 auto', maxHeight: '88vh' }}
            >
                <CoverPage title={title} cover={cover} />
                {pages.map((src, idx) => (
                    <PdfPage key={idx} imageUrl={src} pageNumber={idx + 1} />
                ))}
            </HTMLFlipBook>
        </div>
    );
}
