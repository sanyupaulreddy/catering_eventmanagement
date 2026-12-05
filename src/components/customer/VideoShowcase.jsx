import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { showcaseVideos } from '../../data/videoShowcase';

function ShowcaseCard({ clip, root, playing, duplicate }) {
  const card = useRef(null);
  const video = useRef(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!card.current || !root) return undefined;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { root, rootMargin: '120px 80px', threshold: 0 });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, [root]);

  useEffect(() => {
    const element = video.current;
    if (!element) return undefined;
    if (playing && near && !failed) element.play().catch(() => {});
    else element.pause();
    return () => { element.pause(); };
  }, [playing, near, failed]);

  return (
    <Link to={clip.to} ref={card} className="showcase-card" aria-label={duplicate ? undefined : `${clip.title}: ${clip.to === '/menu' ? 'Explore menu' : 'Explore venues'}`} tabIndex={duplicate ? -1 : undefined}>
      <img className="showcase-poster" src={clip.poster} alt="" loading="lazy" />
      {near && !failed && <video ref={video} src={clip.src} muted loop playsInline preload="none" poster={clip.poster} onError={() => setFailed(true)} aria-hidden="true" />}
      <div className="showcase-shade" />
      <p className="showcase-caption">{clip.caption}</p>
    </Link>
  );
}

function MobileShowcase({ playing, reduced }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState([]);
  const video = useRef(null);
  const touchStart = useRef(null);
  const swiped = useRef(false);
  const clip = showcaseVideos[index];
  const hasVideo = !failed.includes(index);
  const move = (direction = 1, failures = failed) => {
    for (let step = 1; step <= showcaseVideos.length; step += 1) {
      const candidate = (index + direction * step + showcaseVideos.length * 2) % showcaseVideos.length;
      if (!failures.includes(candidate)) { setIndex(candidate); return; }
    }
  };
  useEffect(() => {
    const element = video.current;
    if (!element || !hasVideo) return undefined;
    if (playing && !reduced) element.play().catch(() => {});
    else element.pause();
    return () => element.pause();
  }, [index, playing, reduced, hasVideo]);
  return <div className="showcase-mobile" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; swiped.current = false; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) { swiped.current = true; move(delta < 0 ? 1 : -1); } touchStart.current = null; }}>
    <Link key={clip.id} to={clip.to} className="showcase-mobile-card" aria-label={`${clip.title}: ${clip.to === '/menu' ? 'Explore menu' : 'Explore venues'}`} onClick={(event) => { if (swiped.current) { event.preventDefault(); swiped.current = false; } }}>
      <img src={clip.poster} alt="" className="showcase-poster" />
      {hasVideo && <video ref={video} key={clip.id} src={clip.src} poster={clip.poster} muted playsInline preload="metadata" onEnded={() => { if (playing && !reduced) move(); }} onError={() => { const failures = [...failed, index]; setFailed(failures); move(1, failures); }} aria-hidden="true" />}
      <div className="showcase-shade" />
      <p className="showcase-caption">{clip.caption}</p>
    </Link>
    <div className="showcase-mobile-nav"><button type="button" onClick={() => move(-1)} aria-label="Previous video"><ChevronLeft size={20} /></button><span aria-live="polite">{index + 1} / {showcaseVideos.length}</span><button type="button" onClick={() => move(1)} aria-label="Next video"><ChevronRight size={20} /></button></div>
  </div>;
}

export default function VideoShowcase() {
  const viewportRef = useRef(null);
  const sectionRef = useRef(null);
  const inView = useRef(true);
  const [viewport, setViewport] = useState(null);
  const [paused, setPaused] = useState(false);
  const [manualScroll, setManualScroll] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 780px)').matches);
  const [visible, setVisible] = useState(true);
  const [introVisible, setIntroVisible] = useState(() => Boolean(document.querySelector('.intro-video')));
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => { setViewport(viewportRef.current); }, [mobile]);
  useEffect(() => { const media = window.matchMedia('(max-width: 780px)'); const update = () => setMobile(media.matches); media.addEventListener('change', update); return () => media.removeEventListener('change', update); }, []);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(motion.matches);
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const check = () => setVisible(inView.current && !document.hidden);
    document.addEventListener('visibilitychange', check);
    const observer = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; check(); }, { threshold: 0.01 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => { document.removeEventListener('visibilitychange', check); observer.disconnect(); };
  }, []);
  useEffect(() => {
    const check = () => setIntroVisible(Boolean(document.querySelector('.intro-video')));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const stopped = paused || reduced || !visible || introVisible;
  const motionPaused = paused || manualScroll;
  const toggle = () => {
    if (motionPaused) { if (viewportRef.current) viewportRef.current.scrollLeft = 0; setManualScroll(false); setPaused(false); }
    else setPaused(true);
  };

  return (
    <section ref={sectionRef} className="video-showcase" aria-label="WOWFOOD services video showcase">
      <div className="container showcase-heading">
        <div><div className="eyebrow">WOWFOOD CATERERS &amp; EVENT MANAGEMENT</div><h1>Every celebration, beautifully served.</h1></div>
        <div className="showcase-actions"><Link to="/menu" className="secondary-btn">Explore Menu</Link><Link to="/enquiry" className="primary-btn">Plan Your Event</Link></div>
      </div>
      <div className="showcase-toolbar container"><span>Explore our services</span>{!mobile && <button type="button" className="showcase-toggle" onClick={toggle} aria-pressed={motionPaused} aria-label={motionPaused ? 'Resume video showcase' : 'Pause video showcase'} disabled={reduced}>{motionPaused || reduced ? <Play size={14} /> : <Pause size={14} />}{reduced ? 'Motion reduced' : motionPaused ? 'Resume' : 'Pause'}</button>}</div>
      {mobile ? <MobileShowcase playing={!stopped} reduced={reduced} /> : <div className="showcase-viewport" ref={viewportRef} tabIndex={0} aria-label="Scrollable service videos" onTouchStart={() => setManualScroll(true)} onWheel={() => setManualScroll(true)}>
        <div className={`showcase-track ${stopped || manualScroll ? 'is-paused' : ''}`}>
          {[false, true].map((duplicate) => <div className="showcase-group" aria-hidden={duplicate ? 'true' : undefined} key={String(duplicate)}>
            {showcaseVideos.map((clip) => <ShowcaseCard key={`${duplicate}-${clip.id}`} clip={clip} root={viewport} playing={!stopped} duplicate={duplicate} />)}
          </div>)}
        </div>
      </div>}
    </section>
  );
}
