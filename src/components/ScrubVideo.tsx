import { useEffect, useRef } from 'react';

const VIDEO_SRC = '/assets/aistudio/streamer_scrub_intra.mp4';
const SENSITIVITY = 0.8;
const SMOOTH_RATE = 18;
// Half a 60fps frame (~8.3ms) avoids redundant sub-frame seeks from MP4 timescale rounding
const SEEK_THRESHOLD_SEC = 0.008;
const SETTLE_EPSILON_SEC = 0.002;
const SEEK_WATCHDOG_MS = 250;

export function ScrubVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const viewportWidthRef = useRef<number>(
    typeof window !== 'undefined' ? Math.max(1, window.innerWidth) : 1
  );

  const durationRef = useRef(0);
  const maxSeekTimeRef = useRef(0);
  const metadataReadyRef = useRef(false);

  const targetTimeRef = useRef(0);
  const displayTimeRef = useRef(0);
  const lastSeekTargetRef = useRef(-1);

  const isSeekingRef = useRef(false);
  const seekStartedAtRef = useRef(0);

  const rafIdRef = useRef<number | null>(null);
  const lastFrameNowRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReducedMotion = () => {
      reducedMotionRef.current = mediaQuery.matches;
      if (mediaQuery.matches && rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    updateReducedMotion();

    const stopRaf = () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const tick = (now: number) => {
      rafIdRef.current = null;

      if (reducedMotionRef.current) return;

      const video = videoRef.current;
      if (!video || !metadataReadyRef.current || durationRef.current <= 0) {
        return;
      }

      const prevNow = lastFrameNowRef.current || now;
      lastFrameNowRef.current = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));

      const target = targetTimeRef.current;
      const diff = target - displayTimeRef.current;

      if (Math.abs(diff) <= SETTLE_EPSILON_SEC) {
        displayTimeRef.current = target;
      } else {
        const alpha = 1 - Math.exp(-SMOOTH_RATE * dt);
        displayTimeRef.current += diff * alpha;
      }

      // Recover automatically if a browser drops a seeked callback
      if (
        isSeekingRef.current &&
        !video.seeking &&
        now - seekStartedAtRef.current > SEEK_WATCHDOG_MS
      ) {
        isSeekingRef.current = false;
      }

      const desiredTime = displayTimeRef.current;
      const canSeekNow =
        video.readyState >= 2 && !video.seeking && !isSeekingRef.current;

      if (
        canSeekNow &&
        Math.abs(desiredTime - video.currentTime) >= SEEK_THRESHOLD_SEC &&
        Math.abs(desiredTime - lastSeekTargetRef.current) >= 0.004
      ) {
        isSeekingRef.current = true;
        seekStartedAtRef.current = now;
        lastSeekTargetRef.current = desiredTime;
        video.currentTime = desiredTime;
      }

      const stillInterpolating =
        Math.abs(target - displayTimeRef.current) > SETTLE_EPSILON_SEC;
      const stillNeedsSeek =
        Math.abs(target - video.currentTime) >= SEEK_THRESHOLD_SEC &&
        Math.abs(target - lastSeekTargetRef.current) >= 0.004;

      if (stillInterpolating || stillNeedsSeek) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        lastFrameNowRef.current = 0;
      }
    };

    const scheduleTick = () => {
      if (reducedMotionRef.current || rafIdRef.current !== null) return;
      lastFrameNowRef.current = performance.now();
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (reducedMotionRef.current) return;

      const currentX = event.clientX;
      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      if (delta === 0 || !metadataReadyRef.current || durationRef.current <= 0) {
        return;
      }

      const timeOffset =
        (delta / viewportWidthRef.current) * SENSITIVITY * durationRef.current;
      const nextTime = Math.max(
        0,
        Math.min(maxSeekTimeRef.current, targetTimeRef.current + timeOffset)
      );

      if (Math.abs(nextTime - targetTimeRef.current) < 0.0001) {
        return;
      }

      targetTimeRef.current = nextTime;
      scheduleTick();
    };

    const handleResize = () => {
      viewportWidthRef.current = Math.max(1, window.innerWidth);
    };

    const resetCursorAnchor = () => {
      prevXRef.current = null;
    };

    const videoEl = videoRef.current;

    const handleLoadedMetadata = () => {
      const video = videoRef.current;
      if (!video || !video.duration || Number.isNaN(video.duration)) return;

      video.pause();
      durationRef.current = video.duration;
      maxSeekTimeRef.current = Math.max(0, video.duration - 0.002);
      metadataReadyRef.current = true;
      isSeekingRef.current = false;

      const clamped = Math.max(
        0,
        Math.min(maxSeekTimeRef.current, targetTimeRef.current)
      );
      targetTimeRef.current = clamped;
      displayTimeRef.current = clamped;
      lastSeekTargetRef.current = video.currentTime;
    };

    const handleLoadedData = () => {
      const video = videoRef.current;
      if (!video || !metadataReadyRef.current) return;
      if (Math.abs(targetTimeRef.current - video.currentTime) >= SEEK_THRESHOLD_SEC) {
        scheduleTick();
      }
    };

    const handleSeeked = () => {
      isSeekingRef.current = false;
      const video = videoRef.current;
      if (!video || reducedMotionRef.current) return;

      if (
        Math.abs(targetTimeRef.current - video.currentTime) >= SEEK_THRESHOLD_SEC &&
        Math.abs(targetTimeRef.current - lastSeekTargetRef.current) >= 0.004
      ) {
        scheduleTick();
      }
    };

    if (videoEl) {
      if (videoEl.readyState >= 1) {
        handleLoadedMetadata();
      }
      videoEl.addEventListener('loadedmetadata', handleLoadedMetadata);
      videoEl.addEventListener('loadeddata', handleLoadedData);
      videoEl.addEventListener('seeked', handleSeeked);
    }

    mediaQuery.addEventListener('change', updateReducedMotion);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('blur', resetCursorAnchor);
    document.documentElement.addEventListener('mouseleave', resetCursorAnchor);

    return () => {
      stopRaf();
      if (videoEl) {
        videoEl.removeEventListener('loadedmetadata', handleLoadedMetadata);
        videoEl.removeEventListener('loadeddata', handleLoadedData);
        videoEl.removeEventListener('seeked', handleSeeked);
      }
      mediaQuery.removeEventListener('change', updateReducedMotion);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('blur', resetCursorAnchor);
      document.documentElement.removeEventListener(
        'mouseleave',
        resetCursorAnchor
      );
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={VIDEO_SRC}
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 object-cover pointer-events-none"
      style={{ objectPosition: '70% center', transform: 'translateZ(0)' }}
    />
  );
}
