// 리더보드 시상식 장면: 실내 경기장 천장 봉에 1·2·3위 태극기가 내려와 걸려요(세계선수권 시상식 느낌).
// 배경 사진: Adam Bouse, Unsplash(무료, Unsplash License) — https://unsplash.com/photos/m5nbZDHr8jM
//   경기장 로고가 안 보이게 가운데 전광판을 지우고 크게 흐린 뒤 푸른 톤으로 보정했어요.
// 태극기: 국기 규격 도안(공공 영역)에 천 주름·접힌 자국·천 결을 입혀 만든 이미지예요(public/ceremony/flag-*.webp).
// 모든 이미지는 사이트 안에 있어 외부 요청이 없어요.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const TIER = {
  1: { color: "#D4AF37", soft: "#F3DA8E" },
  2: { color: "#C3CBD4", soft: "#E4E9EE" },
  3: { color: "#C0823F", soft: "#E8BE8F" },
};

// 화면을 내리면 배경이 글보다 천천히 움직여 카메라가 따라오는 느낌을 줘요(움직임 줄이기 설정이면 꺼요).
function useParallax(ref, speed) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      el.style.transform = `translate3d(0, ${Math.round(-rect.top * speed)}px, 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [ref, speed]);
}

function names(g, max) {
  const list = g.rows.map((r) => r.label);
  if (list.length <= max) return { shown: list, more: 0 };
  return { shown: list.slice(0, max), more: list.length - max };
}

/**
 * podium: [{ rank, total, rows: [{ id, label }], place: 1|2|3 }] — place는 시상 자리(1=가운데)
 * variant: "stage"(리더보드 탭) | "projector"(빔프로젝터 고정 화면, 더 크게)
 */
export default function CeremonyHero(props) {
  // 1·2·3위가 바뀌면 장면을 처음부터 다시 보여 줘요.
  const replayKey = props.podium.map((g) => g.rank + ":" + g.rows.map((r) => r.id).join(",")).join("|");
  return <CeremonyScene key={replayKey} {...props} />;
}

function CeremonyScene({ podium, variant = "stage", motto = "A" }) {
  const camRef = useRef(null);
  const secRef = useRef(null);
  useParallax(camRef, 0.3);
  const order = [2, 1, 3].map((p) => podium.find((g) => g.place === p)).filter(Boolean);

  return (
    <section ref={secRef} className={`cer cer-${variant}`} aria-label="1·2·3위 시상식">
      <style>{CEREMONY_CSS}</style>
      <div className="cer-cam" ref={camRef} aria-hidden="true">
        <div className="cer-cam-move">
          <picture>
            <source media="(min-width: 900px)" srcSet="/ceremony/arena-2000.webp" type="image/webp" />
            <img src="/ceremony/arena-1100.webp" alt="" className="cer-photo" decoding="async" />
          </picture>
          <span className="cer-beam cer-beam-1" />
          <span className="cer-beam cer-beam-2" />
          <span className="cer-beam cer-beam-3" />
        </div>
      </div>
      <div className="cer-shade" aria-hidden="true" />

      <div className="cer-rig" aria-hidden="true">
        <div className="cer-rail" />
        <div className="cer-flags">
          {order.map((g) => (
            <div key={g.place} className={`cer-hang cer-hang-${g.place}`}>
              <div className="cer-drop">
                <div className="cer-sway">
                  <div className="cer-wires">
                    <span className="cer-wire cer-wire-l" />
                    <span className="cer-wire cer-wire-r" />
                  </div>
                  <img src={`/ceremony/flag-${g.place}.webp`} alt="" className="cer-flag" decoding="async" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="cer-plates">
        {order.map((g) => {
          const t = TIER[g.place];
          const { shown, more } = names(g, g.place === 1 ? 3 : 2);
          return (
            <div key={g.place} className={`cer-plate cer-plate-${g.place}`}>
              <span className="cer-bar" style={{ background: t.color }} />
              <div className="cer-rank" style={{ color: t.soft }}>
                <span className="cer-rank-num">{g.rank}</span>
                <span className="cer-rank-unit">위</span>
              </div>
              <div className="cer-names">
                {shown.map((n, i) => <span key={i} className="cer-name">{n}</span>)}
                {more > 0 && <span className="cer-more">외 {more}명</span>}
              </div>
              <div className="cer-score">
                <span className="lb-mono">{g.total}</span>
                <span className="cer-score-unit">점</span>
              </div>
            </div>
          );
        })}
      </div>
      <Motto style={motto} secRef={secRef} />
      <div className="cer-grain" aria-hidden="true" />
    </section>
  );
}

// 깃발과 이름표 사이 빈 여백에 붓글씨 문구를 써요. 깃발·순위·이름을 가리지 않게,
// 화면마다 실제 깃발 아래 끝과 이름표 위 끝을 재서 그 사이에만 맞춰 넣어요.
const MOTTO_L1 = "땀방울이 만든 기적,";
const MOTTO_L2A = "대한민국 ";
const MOTTO_GOLD = "1·2·3위";
const MOTTO_L2B = " 석권으로 빛나다";
const MOTTO_TEXT = MOTTO_L1 + MOTTO_L2A + MOTTO_GOLD + MOTTO_L2B;
// 무료 글꼴(Google Fonts, SIL OFL). 문구에 쓰인 글자만 받아요.
const MOTTO_FONT = { A: "East Sea Dokdo", B: "Nanum Brush Script", C: "Dokdo", D: "East Sea Dokdo" };
const MOTTO_FONT_URL = "https://fonts.googleapis.com/css2?family=East+Sea+Dokdo&family=Nanum+Brush+Script&family=Dokdo&display=swap&text=" + encodeURIComponent(MOTTO_TEXT);

function Motto({ style, secRef }) {
  const [box, setBox] = useState(null);
  const innerRef = useRef(null);
  const family = MOTTO_FONT[style] || MOTTO_FONT.A;

  // 깃발 아래 끝 ~ 이름표 위 끝 사이(여백)를 재요. 깃발은 내려오는 중에도 자리(레이아웃)는 그대로라 처음부터 정확해요.
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const sr = sec.getBoundingClientRect();
      const hangs = [...sec.querySelectorAll(".cer-hang")].map((e) => e.getBoundingClientRect());
      const plates = [...sec.querySelectorAll(".cer-plate")].map((e) => e.getBoundingClientRect());
      if (!hangs.length || !plates.length) return;
      const top = Math.max(...hangs.map((r) => r.bottom)) - sr.top + 10;
      const bottom = Math.min(...plates.map((r) => r.top)) - sr.top - 10;
      const flagLeft = Math.min(...hangs.map((r) => r.left)) - sr.left;
      const pad = Math.max(16, sr.width * 0.04);
      if (style === "D" && flagLeft >= 150) {
        // 넓은 화면: 깃발 양옆 세로 여백에 한 줄씩 세로로 써요.
        setBox({ mode: "side", top: sr.height * 0.1, height: sr.height * 0.8, left: pad, width: flagLeft - pad * 1.6, W: sr.width });
      } else {
        const width = Math.min(sr.width - pad * 2, 1100);
        const height = Math.max(0, bottom - top);
        setBox({ mode: "band", top, height, left: (sr.width - width) / 2, width, lines: width / Math.max(height, 1) > 10 ? 1 : style === "B" && width < 600 ? 3 : 2, W: sr.width });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sec);
    // 글꼴이 늦게 도착하면 글자 폭이 달라지니 도착한 뒤 다시 맞춰요.
    const fonts = document.fonts;
    if (fonts) {
      fonts.load(`40px "${family}"`, MOTTO_TEXT).then(measure, () => {});
      fonts.addEventListener && fonts.addEventListener("loadingdone", measure);
    }
    return () => { alive = false; ro.disconnect(); if (fonts && fonts.removeEventListener) fonts.removeEventListener("loadingdone", measure); };
  }, [secRef, style, family]);

  // 글자 크기: 100px로 재 본 뒤 여백에 꼭 맞게 줄여요(세로쓰기는 긴 줄 기준으로 두 줄 같은 크기).
  useLayoutEffect(() => {
    const wrap = innerRef.current;
    if (!wrap || !box) return;
    const els = [...wrap.querySelectorAll(".cer-motto-in, .cer-motto-v")];
    els.forEach((el) => { el.style.fontSize = "100px"; });
    let k = Infinity;
    els.forEach((el) => {
      const w = el.scrollWidth;
      // B는 살짝 기울여 써서 기운 만큼 높이가 늘어나요.
      const h = el.scrollHeight + (style === "B" ? w * 0.065 : 0);
      k = Math.min(k, box.width / Math.max(w, 1), box.height / Math.max(h, 1));
    });
    const max = box.mode === "side" ? 92 : style === "C" ? 64 : 84;
    const size = Math.min(max, Math.floor(100 * k * 0.96));
    els.forEach((el) => { el.style.fontSize = size + "px"; });
    wrap.style.visibility = size < 14 ? "hidden" : "visible";
  }, [box, style]);

  if (!box) return <link rel="stylesheet" href={MOTTO_FONT_URL} />;
  const gold = <span className="cer-motto-gold">{MOTTO_GOLD}</span>;
  const L2 = <>{MOTTO_L2A}{gold}{MOTTO_L2B}</>;
  const cls = `cer-motto cer-motto-${style} cer-motto-${box.mode}`;
  const font = { fontFamily: `"${family}", "IBM Plex Sans KR", sans-serif` };

  if (box.mode === "side") {
    const col = { top: box.top, width: box.width, height: box.height };
    return (
      <>
        <link rel="stylesheet" href={MOTTO_FONT_URL} />
        <div ref={innerRef} className={cls}>
          <div className="cer-motto-col" style={{ ...col, left: box.left }}>
            <div className="cer-motto-v" style={font}>
              <span className="cer-motto-line">땀방울이 만든</span>
              <span className="cer-motto-line cer-motto-v-low">기적,</span>
            </div>
          </div>
          <div className="cer-motto-col cer-motto-col-r" style={{ ...col, right: box.left }}>
            <div className="cer-motto-v cer-motto-v2" style={font}>
              <span className="cer-motto-line">{MOTTO_L2A}{gold}</span>
              <span className="cer-motto-line cer-motto-v-low">석권으로 빛나다</span>
            </div>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <link rel="stylesheet" href={MOTTO_FONT_URL} />
      <div ref={innerRef} className={cls} style={{ left: box.left, top: box.top, width: box.width, height: box.height }}>
        <div className="cer-motto-in" style={font}>
          {box.lines === 1 ? (
            <span className="cer-motto-line cer-motto-l1">{MOTTO_L1} {L2}</span>
          ) : box.lines === 3 ? (
            <>
              <span className="cer-motto-line cer-motto-l1">{MOTTO_L1}</span>
              <span className="cer-motto-line cer-motto-l2 cer-motto-l2a">{MOTTO_L2A}{gold}</span>
              <span className="cer-motto-line cer-motto-l2 cer-motto-l2b">{MOTTO_L2B.trim()}</span>
            </>
          ) : (
            <>
              <span className="cer-motto-line cer-motto-l1">{MOTTO_L1}</span>
              <span className="cer-motto-line cer-motto-l2">{L2}</span>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// 붓으로 쓱 칠한 먹 자국(시안 C 바탕)
const INK = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 60' preserveAspectRatio='none'><filter id='r'><feTurbulence type='fractalNoise' baseFrequency='0.035 0.5' numOctaves='3' seed='4'/><feDisplacementMap in='SourceGraphic' scale='9'/></filter><path filter='url(%23r)' fill='%23060B1C' d='M6 14 C60 6 140 9 220 7 C290 5 350 8 394 13 L392 46 C330 54 250 51 170 53 C100 55 50 52 8 47 Z'/></svg>\")";

const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const CEREMONY_CSS = `
.cer { position: relative; overflow: hidden; isolation: isolate; color: #fff; background: #07102A; }
.cer-stage { height: clamp(420px, 56vh, 500px); }
.cer-projector { height: clamp(460px, 70vh, 900px); }

/* 카메라: 처음엔 가운데 깃발 쪽으로 바짝 다가가 있다가 천천히 물러나며 경기장 전체를 보여 줘요 */
.cer-cam { position: absolute; inset: -10% 0 -6% 0; will-change: transform; z-index: -2; }
.cer-cam-move { position: absolute; inset: 0; transform-origin: 50% 30%;
  animation: cerCamIn 3.2s cubic-bezier(0.2,0.65,0.2,1) both, cerCamDrift 24s ease-in-out 3.2s infinite alternate; }
.cer-photo { width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; }
@keyframes cerCamIn { from { transform: scale(1.28) translate3d(0, 4%, 0); } to { transform: scale(1.04) translate3d(0, 0, 0); } }
@keyframes cerCamDrift { from { transform: scale(1.04) translate3d(0, 0, 0); } to { transform: scale(1.09) translate3d(-1.2%, 0.6%, 0); } }
.cer-beam { position: absolute; top: -10%; width: 22%; height: 80%; pointer-events: none; mix-blend-mode: screen; filter: blur(18px);
  background: linear-gradient(180deg, rgba(190,215,255,0.16), rgba(190,215,255,0) 80%); clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); }
.cer-beam-1 { left: 10%; transform: rotate(14deg); }
.cer-beam-2 { left: 39%; }
.cer-beam-3 { left: 68%; transform: rotate(-14deg); }

.cer-shade { position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(180deg, rgba(5,10,28,0.6) 0%, rgba(5,10,28,0.08) 26%, rgba(5,10,28,0.1) 52%, rgba(5,10,28,0.9) 100%); }
.cer-grain { position: absolute; inset: 0; pointer-events: none; opacity: 0.09; mix-blend-mode: overlay; background-image: ${GRAIN}; }

/* 천장 봉과 깃발 */
.cer-rig { position: absolute; left: 0; right: 0; top: 0; height: 66%; }
.cer-rail { position: absolute; left: -2%; right: -2%; top: 6%; height: 6px; border-radius: 3px;
  background: linear-gradient(180deg, #E9EDF2 0%, #9AA4B1 45%, #4E5866 100%); box-shadow: 0 6px 14px rgba(0,0,0,0.45);
  animation: cerFade 0.8s ease-out both; }
.cer-flags { position: absolute; left: 0; right: 0; top: calc(6% + 4px); display: grid; grid-template-columns: 1fr 1.12fr 1fr; gap: 2.5%;
  max-width: 880px; margin: 0 auto; padding: 0 3%; }
.cer-hang { position: relative; min-width: 0; }
.cer-drop { animation: cerDrop 2.1s cubic-bezier(0.25,0.8,0.25,1) both; }
.cer-hang-3 .cer-drop { animation-delay: 0.5s; }
.cer-hang-2 .cer-drop { animation-delay: 0.85s; }
.cer-hang-1 .cer-drop { animation-delay: 1.2s; }
.cer-sway { transform-origin: 50% 0; animation: cerSway 6s ease-in-out 3.4s infinite; }
.cer-hang-2 .cer-sway { animation-duration: 6.8s; animation-delay: 3.1s; }
.cer-hang-3 .cer-sway { animation-duration: 7.4s; animation-delay: 2.8s; }
/* 줄 길이로 높이를 달리해요: 1위가 가장 높고 3위가 가장 낮아요 */
.cer-wires { position: relative; padding-top: 5%; }
.cer-hang-2 .cer-wires { padding-top: 17%; }
.cer-hang-3 .cer-wires { padding-top: 25%; }
.cer-wire { position: absolute; top: 0; bottom: -2px; width: 1.5px; background: linear-gradient(180deg, rgba(230,236,244,0.9), rgba(170,180,195,0.7)); }
.cer-wire-l { left: 4%; }
.cer-wire-r { right: 4%; }
.cer-flag { display: block; width: 100%; height: auto; filter: drop-shadow(0 14px 18px rgba(0,0,0,0.45)) brightness(0.93) saturate(0.95); }
@keyframes cerDrop { from { transform: translate3d(0, -160%, 0); } 72% { transform: translate3d(0, 2.5%, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes cerSway { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(0.5deg); } 70% { transform: rotate(-0.4deg); } }
@keyframes cerFade { from { opacity: 0; } to { opacity: 1; } }

/* 이름표 */
.cer-plates { position: absolute; left: 0; right: 0; bottom: 0; display: grid; grid-template-columns: 1fr 1.12fr 1fr; gap: 3.5%;
  max-width: 880px; margin: 0 auto; padding: 0 4% 22px; align-items: start; }
.cer-plate { position: relative; text-align: center; padding-top: 14px; min-width: 0; height: 150px; animation: cerPlate 0.6s ease-out both; }
.cer-plate-3 { animation-delay: 2.7s; }
.cer-plate-2 { animation-delay: 2.95s; }
.cer-plate-1 { animation-delay: 3.2s; }
@keyframes cerPlate { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.cer-bar { position: absolute; top: 0; left: 50%; width: 34px; height: 3px; transform: translateX(-50%); border-radius: 2px; }
.cer-rank { display: flex; align-items: baseline; justify-content: center; gap: 2px; line-height: 1; }
.cer-rank-num { font-family: 'Archivo', 'IBM Plex Sans KR', sans-serif; font-weight: 800; font-size: clamp(26px, 7vw, 40px); letter-spacing: -0.02em; }
.cer-plate-1 .cer-rank-num { font-size: clamp(32px, 8.6vw, 52px); }
.cer-rank-unit { font-size: 13px; font-weight: 600; opacity: 0.9; }
.cer-names { display: flex; flex-direction: column; margin-top: 6px; min-width: 0; }
.cer-name { font-weight: 700; font-size: clamp(13px, 3.6vw, 17px); line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cer-plate-1 .cer-name { font-size: clamp(15px, 4.2vw, 20px); }
.cer-more { font-size: 12px; opacity: 0.75; margin-top: 1px; }
.cer-score { margin-top: 4px; font-size: clamp(15px, 4vw, 20px); font-weight: 700; color: rgba(255,255,255,0.92); }
.cer-score-unit { font-size: 12px; font-weight: 500; margin-left: 2px; opacity: 0.75; }

/* 붓글씨 문구: 깃발과 이름표 사이 여백(위치·크기는 화면마다 재서 맞춰요) */
.cer-motto { position: absolute; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; }
.cer-motto-in { display: flex; flex-direction: column; align-items: center; line-height: 1.12; white-space: nowrap; font-weight: 400; color: #F7F3EA; }
.cer-motto-line { display: block; animation: cerInk 1.1s cubic-bezier(0.3,0.7,0.3,1) 3.6s both; }
.cer-motto-l2 { animation-delay: 4.2s; }
.cer-motto-gold { color: #F3DA8E; }
@keyframes cerInk { from { clip-path: inset(-10% 100% -10% -2%); opacity: 0.4; } to { clip-path: inset(-10% -4% -10% -2%); opacity: 1; } }
/* A: 한 줄(좁으면 두 줄) 가운데, 흰 붓글씨 */
.cer-motto-A .cer-motto-in { text-shadow: 0 3px 14px rgba(0,0,0,0.55); letter-spacing: 0.01em; }
/* B: 두 줄 엇갈려 쓴 손글씨 포스터 */
.cer-motto-B .cer-motto-in { align-items: stretch; transform: rotate(-3.5deg); line-height: 1.02; text-shadow: 0 2px 10px rgba(0,0,0,0.6); }
.cer-motto-B .cer-motto-l1 { font-size: 0.78em; align-self: flex-start; }
.cer-motto-B .cer-motto-l2 { align-self: flex-end; margin-left: 0.6em; }
.cer-motto-B .cer-motto-gold { font-size: 1.18em; }
.cer-motto-B .cer-motto-l2a { align-self: center; margin-left: 0; }
.cer-motto-B .cer-motto-l2b { animation-delay: 4.7s; }
/* C: 먹 붓자국 띠 위에 쓴 글씨 */
.cer-motto-C .cer-motto-in { gap: 0.12em; line-height: 1.25; }
.cer-motto-C .cer-motto-line { background: ${INK} center / 100% 100% no-repeat; padding: 0.02em 0.7em 0.06em; }
.cer-motto-C .cer-motto-l1 { align-self: flex-start; margin-left: 0.4em; font-size: 0.82em; }
.cer-motto-C .cer-motto-l2 { align-self: flex-end; }
/* D: 넓은 화면은 깃발 양옆 세로쓰기, 좁은 화면은 두 줄 가운데 */
.cer-motto-side { inset: 0; display: block; }
.cer-motto-col { position: absolute; display: flex; justify-content: center; align-items: flex-start; }
.cer-motto-col-r { align-items: flex-end; }
.cer-motto-v { writing-mode: vertical-lr; text-orientation: upright; white-space: nowrap; line-height: 1.08; color: #F7F3EA; text-shadow: 0 3px 14px rgba(0,0,0,0.55); letter-spacing: -0.06em; word-spacing: -0.45em; }
.cer-motto-v .cer-motto-line { display: block; }
.cer-motto-v-low { padding-top: 1.6em; }
.cer-motto-v .cer-motto-v-low { animation-delay: 4.0s; }
.cer-motto-v2 .cer-motto-line:first-child { animation-delay: 4.4s; }
.cer-motto-side .cer-motto-line { animation-name: cerInkV; }
.cer-motto-v2 .cer-motto-v-low { animation-delay: 4.8s; }
@keyframes cerInkV { from { clip-path: inset(-2% -10% 100% -10%); opacity: 0.4; } to { clip-path: inset(-2% -10% -4% -10%); opacity: 1; } }
.cer-motto-D.cer-motto-band .cer-motto-in { text-shadow: 0 3px 14px rgba(0,0,0,0.55); }

@media (min-width: 768px) {
  .cer-stage { height: clamp(560px, 80vh, 680px); }
  .cer-projector { height: clamp(600px, 84vh, 1000px); }
  .cer-projector .cer-flags, .cer-projector .cer-plates { max-width: 1200px; }
  .cer-projector .cer-plate { height: 210px; }
  .cer-projector .cer-rank-num { font-size: 56px; }
  .cer-projector .cer-plate-1 .cer-rank-num { font-size: 72px; }
  .cer-projector .cer-name { font-size: 22px; }
  .cer-projector .cer-plate-1 .cer-name { font-size: 28px; }
  .cer-projector .cer-score { font-size: 26px; }
  .cer-flags { padding: 0 4%; }
  .cer-rail { height: 8px; }
  .cer-plates { padding-bottom: 30px; }
  .cer-plate { height: 168px; }
}
@media (prefers-reduced-motion: reduce) {
  .cer-cam-move, .cer-rail, .cer-drop, .cer-sway, .cer-plate, .cer-motto-line { animation: none !important; }
  .cer-cam-move { transform: scale(1.04); }
}
`;
