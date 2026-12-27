import { useEffect, useRef, useState } from 'react';

const PAGE = 12; // cards shown at first; 12 more each time the end of the list scrolls into view

/** Long card lists: show 12, add 12 when `end` nears the viewport, start over when `resetKey` (the filters) changes. */
export function usePaged(total: number, resetKey: string, paused = false) {
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [resetKey]);
  const end = useRef<HTMLDivElement>(null);
  const more = shown < total;
  useEffect(() => {
    if (paused || !more || !end.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown((n) => n + PAGE); }, { rootMargin: '400px' });
    io.observe(end.current);
    return () => io.disconnect();
  }, [paused, more, shown]);
  return { shown, more, end, showMore: () => setShown((n) => n + PAGE) };
}
