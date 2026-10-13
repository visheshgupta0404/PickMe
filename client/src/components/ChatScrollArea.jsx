import React, { useRef, useState, useLayoutEffect } from 'react';
import { ArrowDown } from 'lucide-react';

// Only scroll the chat pane; keep the page and composer in place.
export const ChatScrollArea = ({ children, className = '', feedClassName = '' }) => {
  const feedRef = useRef(null);
  const contentRef = useRef(null);
  const following = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const followLatest = () => {
    const feed = feedRef.current;
    if (feed && following.current) feed.scrollTop = feed.scrollHeight;
  };
  useLayoutEffect(followLatest);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(followLatest);
    observer.observe(contentRef.current);
    observer.observe(feedRef.current);
    return () => observer.disconnect();
  }, []);

  const onScroll = () => {
    const feed = feedRef.current;
    following.current = feed.scrollHeight - feed.clientHeight - feed.scrollTop <= 48;
    setShowJump(!following.current);
  };
  const jump = () => {
    following.current = true;
    setShowJump(false);
    followLatest();
  };

  return (
    <div className={`relative min-h-0 ${className}`}>
      <div ref={feedRef} onScroll={onScroll} aria-live="polite" className={`h-full overflow-y-auto overscroll-contain ${feedClassName}`}>
        <div ref={contentRef}>{children}</div>
      </div>
      {showJump && (
        <button type="button" onClick={jump} aria-label="Jump to latest messages" title="Jump to latest messages"
          className="absolute bottom-3 right-4 z-10 h-11 w-11 rounded-full bg-amber-500 text-slate-950 shadow-lg border border-amber-300 flex items-center justify-center hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 cursor-pointer">
          <ArrowDown size={22} />
        </button>
      )}
    </div>
  );
};
