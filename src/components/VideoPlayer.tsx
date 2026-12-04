import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RectangleHorizontal,
  Captions,
  Settings,
} from 'lucide-react';
import { VideoItem } from '../types/video';
import { formatTime } from '../data/mockCatalog';
import { getUiText, Language } from '../i18n/translations';

interface VideoPlayerProps {
  video: VideoItem;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  seekRequest: { time: number; nonce: number } | null;
  onEnded: () => void;
  onNextVideo?: () => void;
  theaterMode: boolean;
  onToggleTheaterMode: () => void;
  lang?: Language;
}

const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2];

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  currentTime,
  onTimeUpdate,
  seekRequest,
  onEnded,
  onNextVideo,
  theaterMode,
  onToggleTheaterMode,
  lang = 'th',
}) => {
  const t = getUiText(lang);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const thumbImgRef = useRef<HTMLImageElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);

  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;

  // Reset playback on video change
  useEffect(() => {
    setIsPlaying(true);
    setShowSpeedMenu(false);
    if (video.thumbnailUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = video.thumbnailUrl;
      img.onload = () => {
        thumbImgRef.current = img;
      };
    } else {
      thumbImgRef.current = null;
    }
  }, [video.id, video.thumbnailUrl]);

  // Apply external seek requests (e.g. clicking chapter timestamp)
  useEffect(() => {
    if (!seekRequest) return;
    if (video.videoFileUrl && videoRef.current) {
      videoRef.current.currentTime = seekRequest.time;
    }
    onTimeUpdate(seekRequest.time);
    setIsPlaying(true);
  }, [seekRequest, video.videoFileUrl, onTimeUpdate]);

  // Real HTML5 video playback sync if user uploaded a local video file
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !video.videoFileUrl) return;
    el.playbackRate = playbackRate;
    el.volume = muted ? 0 : volume;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, muted, volume, playbackRate, video.videoFileUrl]);

  // Canvas-driven smooth animated playback for curated videos
  useEffect(() => {
    if (video.videoFileUrl || video.youtubeVideoId) return;

    let lastTs = performance.now();
    let frameId = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      let t = timeRef.current;
      if (isPlaying) {
        t += dt * playbackRate;
        if (t >= video.durationSeconds) {
          onTimeUpdate(video.durationSeconds);
          setIsPlaying(false);
          onEnded();
          return;
        }
        onTimeUpdate(t);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawScene(ctx, canvas.width, canvas.height, t, video, thumbImgRef.current);
        }
      }

      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(frameId);
  }, [video, isPlaying, playbackRate, onTimeUpdate, onEnded]);

  // Keyboard shortcuts (only for custom canvas/local video player; YouTube iframe handles its own keys)
  useEffect(() => {
    if (video.youtubeVideoId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((m) => !m);
      } else if (e.key.toLowerCase() === 't') {
        onToggleTheaterMode();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = Math.min(video.durationSeconds, timeRef.current + 5);
        if (videoRef.current) videoRef.current.currentTime = next;
        onTimeUpdate(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = Math.max(0, timeRef.current - 5);
        if (videoRef.current) videoRef.current.currentTime = prev;
        onTimeUpdate(prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video.durationSeconds, video.youtubeVideoId, onTimeUpdate, onToggleTheaterMode]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const [isScrubbing, setIsScrubbing] = useState(false);

  const toggleFullscreen = () => {
    const webkitEl = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!document.fullscreenElement) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {
          webkitEl?.webkitEnterFullscreen?.();
        });
      } else {
        webkitEl?.webkitEnterFullscreen?.();
      }
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleScrub = (clientX: number) => {
    const bar = progressBarRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const newTime = ratio * video.durationSeconds;
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
    onTimeUpdate(newTime);
  };

  const progressPercent =
    video.durationSeconds > 0
      ? Math.min(100, (currentTime / video.durationSeconds) * 100)
      : 0;

  const activeSubtitle = showCaptions
    ? video.subtitles.find((s) => currentTime >= s.start && currentTime <= s.end)
    : undefined;

  const currentChapter = [...video.chapters]
    .reverse()
    .find((ch) => currentTime >= ch.timeSeconds);

  if (video.youtubeVideoId && /^[a-zA-Z0-9_-]{11}$/.test(video.youtubeVideoId)) {
    const embedSrc = `https://www.youtube.com/embed/${video.youtubeVideoId}?rel=0&modestbranding=1&playsinline=1`;
    return (
      <div
        className={`relative w-full bg-black overflow-hidden ${
          theaterMode
            ? 'aspect-video md:aspect-[21/9] md:max-h-[76vh] rounded-none'
            : 'aspect-video rounded-xl'
        }`}
      >
        <iframe
          key={video.youtubeVideoId}
          src={embedSrc}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={() => setControlsVisible(true)}
      onTouchStart={() => setControlsVisible(true)}
      onMouseLeave={() => isPlaying && setControlsVisible(false)}
      className={`relative w-full bg-black overflow-hidden select-none group ${
        theaterMode
          ? 'aspect-video md:aspect-[21/9] md:max-h-[76vh] rounded-none'
          : 'aspect-video rounded-xl'
      }`}
    >
      {/* Media Surface */}
      {video.videoFileUrl ? (
        <video
          ref={videoRef}
          src={video.videoFileUrl}
          onClick={() => setIsPlaying((p) => !p)}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            onEnded();
          }}
          className="w-full h-full object-contain bg-black cursor-pointer"
        />
      ) : (
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          onClick={() => setIsPlaying((p) => !p)}
          className="w-full h-full object-cover cursor-pointer"
        />
      )}

      {/* Center Play Overlay when paused */}
      {!isPlaying && (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={t.playVideo}
          className="absolute inset-0 flex items-center justify-center bg-black/25 cursor-pointer"
        >
          <span className="w-16 h-16 rounded-full bg-black/75 hover:bg-[#FF0033] text-white flex items-center justify-center transition-colors shadow-lg">
            <Play className="w-7 h-7 fill-white ml-1" />
          </span>
        </button>
      )}

      {/* Live Subtitle Cue */}
      {activeSubtitle && (
        <div className="pointer-events-none absolute inset-x-4 bottom-16 flex justify-center">
          <span className="px-3 py-1 rounded bg-black/80 text-white text-sm sm:text-base font-medium text-center max-w-2xl">
            {activeSubtitle.text}
          </span>
        </div>
      )}

      {/* Controls Scrim & Bar */}
      <div
        className={`absolute inset-x-0 bottom-0 pt-14 pb-2.5 px-3 sm:px-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-200 ${
          controlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Scrubbable Progress Bar (mouse + touch pointer) */}
        <div
          ref={progressBarRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setIsScrubbing(true);
            handleScrub(e.clientX);
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            setHoverPercent(ratio * 100);
            setHoverTime(ratio * video.durationSeconds);
            if (isScrubbing) handleScrub(e.clientX);
          }}
          onPointerUp={() => setIsScrubbing(false)}
          onPointerCancel={() => setIsScrubbing(false)}
          onMouseLeave={() => setHoverTime(null)}
          className="relative h-7 sm:h-5 flex items-center cursor-pointer group/bar touch-none"
        >
          {hoverTime !== null && (
            <div
              style={{ left: `${hoverPercent}%` }}
              className="pointer-events-none -translate-x-1/2 absolute -top-7 px-2 py-0.5 rounded bg-black/90 text-white text-xs font-mono tabular-nums whitespace-nowrap"
            >
              {formatTime(hoverTime)}
            </div>
          )}

          <div className="relative w-full h-1 group-hover/bar:h-1.5 transition-[height] bg-white/30 rounded-full overflow-hidden">
            <div
              style={{ width: `${Math.min(100, progressPercent + 14)}%` }}
              className="absolute inset-y-0 left-0 bg-white/35"
            />
            <div
              style={{ width: `${progressPercent}%` }}
              className="absolute inset-y-0 left-0 bg-[#FF0033]"
            />
          </div>

          <div
            style={{ left: `${progressPercent}%` }}
            className="absolute -translate-x-1/2 w-3 h-3 rounded-full bg-[#FF0033] scale-0 group-hover/bar:scale-100 transition-transform shadow"
          />
        </div>

        {/* Bottom Controls Row */}
        <div className="mt-1 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? t.pause : t.play}
              className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white" />
              ) : (
                <Play className="w-5 h-5 fill-white ml-0.5" />
              )}
            </button>

            {onNextVideo && (
              <button
                type="button"
                onClick={onNextVideo}
                aria-label={t.nextVideo}
                title={t.nextVideo}
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                <SkipForward className="w-4.5 h-4.5 fill-white" />
              </button>
            )}

            <div className="flex items-center gap-1.5 group/vol">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? t.unmute : t.mute}
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-4.5 h-4.5" />
                ) : (
                  <Volume2 className="w-4.5 h-4.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  if (val > 0 && muted) setMuted(false);
                }}
                aria-label={t.volumeLabel}
                className="hidden sm:block w-16 accent-white cursor-pointer"
              />
            </div>

            <div className="ml-1 text-xs font-mono tabular-nums text-white/90 whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(video.durationSeconds)}
            </div>

            {currentChapter && (
              <span className="hidden lg:inline-block ml-2 text-xs text-white/80 truncate max-w-[200px]">
                · {currentChapter.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 relative">
            <button
              type="button"
              onClick={() => setShowCaptions((c) => !c)}
              aria-label={t.captionsLabel}
              title={t.captionsLabel}
              className={`w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer ${
                showCaptions ? 'text-[#FF0033]' : 'text-white'
              }`}
            >
              <Captions className="w-5 h-5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSpeedMenu((s) => !s)}
                aria-label={t.playbackSpeedLabel}
                title={t.playbackSpeedLabel}
                className="h-9 px-2 rounded-full hover:bg-white/15 flex items-center gap-1 text-xs font-mono tabular-nums cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>{playbackRate}x</span>
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-11 right-0 w-32 rounded-xl bg-zinc-900/95 border border-white/15 py-1.5 shadow-xl z-20">
                  {SPEED_OPTIONS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(rate);
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs font-mono flex items-center justify-between hover:bg-white/10 cursor-pointer ${
                        playbackRate === rate ? 'text-[#FF0033] font-semibold' : 'text-white'
                      }`}
                    >
                      <span>{rate === 1 ? t.speedNormal : `${rate}x`}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheaterMode}
              aria-label={t.theaterModeLabel}
              title={t.theaterModeLabel}
              className="hidden sm:flex w-9 h-9 rounded-full hover:bg-white/15 items-center justify-center cursor-pointer"
            >
              <RectangleHorizontal className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
              title={isFullscreen ? t.exitFullscreen : t.fullscreen}
              className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  video: VideoItem,
  thumbImg: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, w, h);

  // If generated thumbnail image is loaded, render gentle cinema Ken Burns motion + theme atmospheric overlay
  if (thumbImg) {
    const scale = 1.04 + Math.sin(t * 0.25) * 0.04;
    const dx = Math.sin(t * 0.18) * 18;
    const dy = Math.cos(t * 0.14) * 10;

    ctx.save();
    ctx.translate(w / 2 + dx, h / 2 + dy);
    ctx.scale(scale, scale);
    const imgRatio = thumbImg.width / thumbImg.height;
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    if (imgRatio > canvasRatio) {
      drawW = h * imgRatio;
    } else {
      drawH = w / imgRatio;
    }
    ctx.drawImage(thumbImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Subtle atmospheric motion layer per sceneTheme
    if (video.sceneTheme === 'tokyo-rain') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 48; i++) {
        const rx = ((i * 97 + t * 140) % (w + 80)) - 40;
        const ry = ((i * 53 + t * 520) % (h + 60)) - 30;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 22);
        ctx.stroke();
      }
    } else if (video.sceneTheme === 'lofi-vinyl' || video.sceneTheme === 'desk-waveform') {
      // Live subtle EQ visualizer bar at bottom-left
      const barCount = 24;
      for (let i = 0; i < barCount; i++) {
        const barH = 10 + Math.abs(Math.sin(t * 3.5 + i * 0.55)) * 42;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(36 + i * 10, h - 84 - barH, 6, barH);
      }
    } else if (video.sceneTheme === 'mountain-mist') {
      const mistGrad = ctx.createLinearGradient(0, h * 0.5, 0, h);
      mistGrad.addColorStop(0, 'rgba(255,255,255,0)');
      mistGrad.addColorStop(1, `rgba(255,255,255,${0.08 + Math.sin(t * 0.6) * 0.04})`);
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, h * 0.5, w, h * 0.5);
    }
    return;
  }

  // Procedural animated motion canvas for vector-artwork videos
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (video.sceneTheme === 'cosmic-orbit') {
    grad.addColorStop(0, '#020617');
    grad.addColorStop(1, '#172554');
  } else if (video.sceneTheme === 'arcade-grid') {
    grad.addColorStop(0, '#1E1035');
    grad.addColorStop(1, '#3B0764');
  } else if (video.sceneTheme === 'market-pulse') {
    grad.addColorStop(0, '#022C22');
    grad.addColorStop(1, '#065F46');
  } else {
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E293B');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Kinetic geometric scene
  if (video.sceneTheme === 'cosmic-orbit') {
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 260, 96, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 64, 0, Math.PI * 2);
    ctx.fill();

    const angle = t * 0.9;
    const px = w / 2 + Math.cos(angle) * 260 * Math.cos(-0.25) - Math.sin(angle) * 96 * Math.sin(-0.25);
    const py = h / 2 + Math.cos(angle) * 260 * Math.sin(-0.25) + Math.sin(angle) * 96 * Math.cos(-0.25);
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dynamic audio/telemetry wave bars
    const bars = 32;
    const startX = (w - bars * 26) / 2;
    for (let i = 0; i < bars; i++) {
      const amp = 40 + Math.abs(Math.sin(t * 2.4 + i * 0.42)) * 180;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.75)' : 'rgba(244, 63, 94, 0.65)';
      ctx.fillRect(startX + i * 26, h / 2 - amp / 2, 14, amp);
    }
  }
}
