import { useEffect, useRef } from 'react';
import { useEditorStore } from '../stores/editor';

export function usePlayback() {
  const { project, playhead, isPlaying, setPlayhead, setIsPlaying } = useEditorStore();
  const rafRef = useRef<number>();
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!isPlaying || !project) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      return;
    }

    const duration = project.settings.duration;
    const framerate = project.settings.framerate;
    const frameTime = 1000 / framerate;

    const animate = () => {
      const now = Date.now();
      const delta = now - lastTimeRef.current;

      if (delta >= frameTime) {
        const newPlayhead = playhead + delta;

        if (newPlayhead >= duration) {
          // Loop back to start
          setPlayhead(0);
          setIsPlaying(false);
        } else {
          setPlayhead(newPlayhead);
        }

        lastTimeRef.current = now;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    lastTimeRef.current = Date.now();
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, playhead, project, setPlayhead, setIsPlaying]);
}
