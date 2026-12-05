import React, { useEffect, useRef, useState } from 'react';

const MOBILE = '/videos/wowfood-intro-mobile.mp4';
const DESKTOP = '/videos/wowfood-intro-desktop.mp4';
const MOBILE_QUERY = '(max-width: 767px)';

export default function IntroVideo({ onClose, manual = false }) {
  const videoRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closed = useRef(false);
  const finishTimer = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [source, setSource] = useState(() => window.matchMedia(MOBILE_QUERY).matches ? MOBILE : DESKTOP);
  onCloseRef.current = onClose;

  const finish = (completed = false) => {
    if (closed.current) return;
    closed.current = true;
    if (completed) {
      try { localStorage.setItem('wowfood_intro_complete', '1'); } catch { /* Storage may be unavailable. */ }
    }
    setLeaving(true);
    finishTimer.current = window.setTimeout(() => onCloseRef.current(), 250);
  };

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setSource(media.matches ? MOBILE : DESKTOP);
    media.addEventListener('change', update);
    return () => { media.removeEventListener('change', update); window.clearTimeout(finishTimer.current); };
  }, []);

  useEffect(() => {
    if (!manual && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try { localStorage.setItem('wowfood_intro_complete', '1'); } catch { /* Storage may be unavailable. */ }
      onCloseRef.current();
      return undefined;
    }
    let cancelled = false;
    const video = videoRef.current;
    const timeout = window.setTimeout(() => { if (!cancelled) finish(false); }, 12000);
    const onPlaying = () => {
      window.clearTimeout(timeout);
      setAutoplayBlocked(false);
      // Mark only after playback actually begins, so refreshing mid-intro does not replay it.
      try { localStorage.setItem('wowfood_intro_complete', '1'); } catch { /* Storage may be unavailable. */ }
    };
    video.addEventListener('playing', onPlaying);
    const play = video.play();
    if (play && typeof play.catch === 'function') play.catch((err) => {
      if (cancelled || err.name === 'AbortError') return;
      if (err.name === 'NotAllowedError') {
        window.clearTimeout(timeout);
        setAutoplayBlocked(true);
      } else finish(false);
    });
    return () => { cancelled = true; window.clearTimeout(timeout); video.removeEventListener('playing', onPlaying); };
  }, [source]);

  return (
    <div className={`intro-video ${leaving ? 'intro-video--leaving' : ''}`} role="region" aria-label="WOWFOOD introduction">
      <video key={source} ref={videoRef} src={source} autoPlay muted playsInline preload="metadata" onEnded={() => finish(true)} onError={() => finish(false)} />
      {autoplayBlocked && <button className="intro-play" type="button" onClick={() => videoRef.current?.play().catch(() => {})}>Play welcome video</button>}
      <button className="intro-skip" type="button" onClick={() => finish(true)}>Skip intro</button>
    </div>
  );
}
