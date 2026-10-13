import { useEffect, useRef, useCallback } from 'react';

export const useTypingSignal = updateTyping => {
  const timer = useRef(null);
  const active = useRef(false);
  const last = useRef(0);
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    if (active.current) updateTyping(false);
    active.current = false;
  }, [updateTyping]);
  useEffect(() => stop, [stop]);
  const change = value => {
    if (!value.trim()) { stop(); return; }
    const now = Date.now();
    if (!active.current || now - last.current >= 1200) { updateTyping(true); last.current = now; }
    active.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(stop, 1800);
  };
  return { change, stop };
};
