import { useEffect, useRef, useState } from 'react';
import { port } from '../../API';

type Props = { steamid: string; visible: boolean; mirror?: boolean };
// One Praxis receiver per player. Observed panel copies the already decoded video.
const liveVideos = new Map<string, HTMLVideoElement>();
const ready = (video: HTMLVideoElement) => video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0 && !video.paused && !video.ended;

function Receiver({ id, visible }: { id: string; visible: boolean }) {
    const frame = useRef<HTMLIFrameElement>(null);
    const [live, setLive] = useState(false);
    const params = new URLSearchParams(window.location.search);
    const localManager = ['localhost', '127.0.0.1'].includes(window.location.hostname) && window.location.port === String(port);
    const base = localManager ? window.location.origin : `http://127.0.0.1:${port}`;
    const source = new URL(`/camera-source/${id}`, base);
    source.search = 'transparent=1&fit=cover&label=0';
    new URLSearchParams(params.get('cameraSourceQuery') || '').forEach((value, key) => source.searchParams.set(key, value));
    source.searchParams.set('label', '0');
    useEffect(() => {
        let previous: HTMLVideoElement | undefined;
        let lastTime = -1;
        let lastProgress = 0;
        let warned = false;
        const inspect = () => {
            let video: HTMLVideoElement | undefined;
            try {
                const doc = frame.current?.contentWindow?.document;
                video = doc ? Array.from(doc.querySelectorAll('video')).find(ready) : undefined;
            } catch (error) {
                if (!warned) { console.warn('Praxis camera: cannot inspect cross-origin feed; photo fallback', id, error); warned = true; }
            }
            if (video && (video !== previous || video.currentTime !== lastTime)) {
                lastTime = video.currentTime;
                lastProgress = performance.now();
            }
            previous = video;
            const active = !!video && performance.now() - lastProgress < 2500;
            if (active && video) liveVideos.set(id, video);
            else liveVideos.delete(id);
            setLive(active);
        };
        const timer = window.setInterval(inspect, 150);
        inspect();
        return () => { window.clearInterval(timer); liveVideos.delete(id); };
    }, [id, source.toString()]);
    return <iframe ref={frame} className="praxis-camera-source" src={source.toString()}
        title={`Praxis camera ${id}`} allow="autoplay; fullscreen" tabIndex={-1}
        style={{border: 0, width: '100%', height: '100%', display: 'block', background: 'transparent', pointerEvents: 'none', opacity: visible && live ? 1 : 0}} />;
}

function Mirror({ id, visible }: { id: string; visible: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const target = canvas.current;
        const ctx = target?.getContext('2d');
        if (!target || !ctx || !visible) return;
        const avatar = target.closest(".avatar");
        const showVideo = (active: boolean) => {
            target.style.opacity = active ? "1" : "0";
            avatar?.classList.toggle("z1c-live-camera", active);
        };
        showVideo(false);
        let request = 0;
        let lastDraw = 0;
        const draw = (time: number) => {
            const video = liveVideos.get(id);
            if (!video || !ready(video)) showVideo(false);
            else if (time - lastDraw >= 1000 / 30) {
                try {
                    const w = video.videoWidth, h = video.videoHeight;
                    const ratio = target.width / target.height;
                    const cropW = Math.min(w, h * ratio);
                    const cropH = cropW / ratio;
                    ctx.drawImage(video, (w-cropW)/2, (h-cropH)/2, cropW, cropH, 0, 0, target.width, target.height);
                    showVideo(true);
                    lastDraw = time;
                } catch { showVideo(false); }
            }
            request = window.requestAnimationFrame(draw);
        };
        request = window.requestAnimationFrame(draw);
        return () => { window.cancelAnimationFrame(request); showVideo(false); ctx.clearRect(0, 0, target.width, target.height); };
    }, [id, visible]);
    return <canvas ref={canvas} width={640} height={360} style={{width:'100%',height:'100%',display:'block',opacity:0,pointerEvents:'none'}} />;
}

export default function CameraView({ steamid, visible, mirror = false }: Props) {
    const id = String(steamid).trim();
    if (!/^\d{17}$/.test(id)) return null;
    return mirror ? <Mirror key={id} id={id} visible={visible} /> : <Receiver key={id} id={id} visible={visible} />;
}
