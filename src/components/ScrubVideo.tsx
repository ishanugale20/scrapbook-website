import { useEffect, useRef, useState } from 'react';

const VIDEO_SRC = '/assets/aistudio/streamer_scrub_intra.mp4';
const SENSITIVITY = 0.8;

export function ScrubVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const [resolvedSrc, setResolvedSrc] = useState(VIDEO_SRC);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    fetch(VIDEO_SRC)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        // Fall back to direct static asset URL if blob prefetch fails
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const video = videoRef.current;
      if (!video || !video.duration || Number.isNaN(video.duration)) {
        return;
      }

      const currentX = event.clientX;
      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      if (delta === 0) {
        return;
      }

      const timeOffset =
        (delta / window.innerWidth) * SENSITIVITY * video.duration;
      const nextTime = Math.max(
        0,
        Math.min(video.duration, targetTimeRef.current + timeOffset)
      );

      targetTimeRef.current = nextTime;

      if (!isSeekingRef.current && video.readyState >= 1) {
        if (Math.abs(video.currentTime - nextTime) > 0.001) {
          isSeekingRef.current = true;
          video.currentTime = nextTime;
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    isSeekingRef.current = false;
    if (!video || !video.duration) return;

    const clamped = Math.max(0, Math.min(video.duration, targetTimeRef.current));
    targetTimeRef.current = clamped;
    if (Math.abs(video.currentTime - clamped) > 0.001) {
      isSeekingRef.current = true;
      video.currentTime = clamped;
    }
  };

  const handleSeeked = () => {
    const video = videoRef.current;
    if (!video) {
      isSeekingRef.current = false;
      return;
    }

    if (Math.abs(video.currentTime - targetTimeRef.current) > 0.001) {
      video.currentTime = targetTimeRef.current;
    } else {
      isSeekingRef.current = false;
    }
  };

  return (
    <video
      ref={videoRef}
      src={resolvedSrc}
      muted
      playsInline
      preload="auto"
      onLoadedMetadata={handleLoadedMetadata}
      onSeeked={handleSeeked}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 object-cover pointer-events-none"
      style={{ objectPosition: '70% center' }}
    />
  );
}
