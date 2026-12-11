import { useEffect, useState } from 'react';
import { useOnConfigChange } from '../../API/contexts/actions';
import { apiUrl } from '../../API';
import { hudIdentity } from '../../API/HUD';
import { sponsorSlots, sponsorSources, sponsorInterval } from './sponsorSources';
import './sponsors.css';

interface Slide { slot: number; sources: string[] }
interface Loaded { slot: number; src: string }

export default function Sponsors() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [interval, setIntervalMs] = useState(8000);
  useOnConfigChange('display_settings', data => {
    const settings = (data ?? {}) as Record<string, unknown>;
    const next: Slide[] = [];
    const name = encodeURIComponent(hudIdentity.name || 'dev');
    for (let slot = 1; slot <= sponsorSlots; slot++) {
      const field = `sponsor_${slot}`;
      const endpoint = `api/huds/${name}/display_settings/${field}?isDev=${hudIdentity.isDev}`;
      const sources = sponsorSources(settings[field], settings[`${field}_url`], `${apiUrl}${endpoint}`, `http://127.0.0.1:1349/${endpoint}`);
      if (sources.length) next.push({slot, sources});
    }
    setSlides(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
    setIntervalMs(sponsorInterval(settings.sponsor_rotation));
  }, []);
  return slides.length ? <Carousel key={JSON.stringify(slides)} slides={slides} interval={interval}/> : null;
}

function Carousel({ slides, interval }: {slides: Slide[]; interval: number}) {
  const [loaded, setLoaded] = useState<Loaded[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const probes: HTMLImageElement[] = [];
    const timers: number[] = [];
    for (const slide of slides) {
      const trySource = (index: number) => {
        if (cancelled || index >= slide.sources.length) return;
        const img = new Image();
        probes.push(img);
        let finished = false;
        const complete = (ok: boolean) => {
          if (finished || cancelled) return;
          finished = true;
          window.clearTimeout(timer);
          img.onload = img.onerror = null;
          if (!ok) { trySource(index + 1); return; }
          setLoaded(old => [...old.filter(v => v.slot !== slide.slot), {slot: slide.slot, src: slide.sources[index]}].sort((a,b) => a.slot-b.slot));
        };
        const timer = window.setTimeout(() => complete(false), 5000);
        timers.push(timer);
        img.onload = () => complete(img.naturalWidth > 0);
        img.onerror = () => complete(false);
        img.src = slide.sources[index];
      };
      trySource(0);
    }
    return () => { cancelled = true; timers.forEach(t => window.clearTimeout(t)); probes.forEach(img => {img.onload = img.onerror = null;}); };
  }, [slides]);
  const count = loaded.length;
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => setActive(i => (i+1)%count), interval);
    return () => window.clearInterval(timer);
  }, [count, interval]);
  if (!count) return null;
  const current = active % count;
  return <div className="z132-sponsors" aria-label="Sponsors">
    {loaded.map((logo,i) => <img key={`${logo.slot}:${logo.src}`} className={i === current ? 'is-active' : ''} src={logo.src} alt="" aria-hidden={i !== current} onError={() => setLoaded(old => old.filter(v => v.slot !== logo.slot))}/>)}
  </div>;
}
