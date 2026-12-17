import React, { useEffect, useRef, useState } from 'react';

/**
 * A row of prototype recordings. Only the active video plays, and only while
 * it is on screen. Hover, focus or tap makes a video active.
 */
export default function ContentVideos({ items, initialIndex = 0, columns }) {
  const [active, setActive] = useState(initialIndex);
  const [playing, setPlaying] = useState(null);
  const videos = useRef([]);
  const cards = useRef([]);
  const current = useRef(initialIndex);
  const visible = useRef(new Set());
  const requested = useRef(false);
  const sync = useRef(() => {});

  function select(index) {
    current.current = index;
    requested.current = true;
    setActive(index);
    sync.current();
  }

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    sync.current = () => {
      videos.current.forEach((video, index) => {
        if (!video) return;
        const shouldPlay = index === current.current && visible.current.has(index)
          && !document.hidden && (!reduced.matches || requested.current);
        if (shouldPlay) { if (video.paused) video.play().catch(() => {}); }
        else video.pause();
      });
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const index = cards.current.indexOf(entry.target);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) visible.current.add(index);
        else visible.current.delete(index);
      });
      sync.current();
    }, { threshold: [0, 0.25] });
    cards.current.forEach(card => card && observer.observe(card));
    const onChange = () => sync.current();
    document.addEventListener('visibilitychange', onChange);
    reduced.addEventListener('change', onChange);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onChange);
      reduced.removeEventListener('change', onChange);
      videos.current.forEach(video => video?.pause());
      sync.current = () => {};
    };
  }, []);

  function onPlay(event, index) {
    if (current.current !== index || document.hidden) { event.currentTarget.pause(); return; }
    videos.current.forEach((video, i) => { if (i !== index) video?.pause(); });
  }

  return (
    <div className="content-videos-grid" style={{ '--cv-columns': columns || items.length }}>
      {items.map((item, index) => (
        <figure
          key={item.src}
          ref={el => { cards.current[index] = el; }}
          className={'content-videos-item' + (active === index ? ' is-active' : '') + (playing === index ? ' is-playing' : '')}
          onPointerEnter={event => { if (event.pointerType !== 'touch') select(index); }}
          onFocus={() => select(index)}
          onPointerDown={() => select(index)}
        >
          <div className="content-videos-frame" style={{ aspectRatio: item.aspectRatio }}>
            <div className="content-videos-media">
              <video
                ref={el => { videos.current[index] = el; }}
                src={item.src}
                poster={item.poster}
                muted loop playsInline controls preload="metadata"
                aria-label={item.label || item.title}
                onPlay={event => onPlay(event, index)}
                onPlaying={event => {
                  if (current.current !== index || document.hidden) { event.currentTarget.pause(); return; }
                  setPlaying(index);
                }}
                onPause={() => setPlaying(value => (value === index ? null : value))}
                onError={() => setPlaying(value => (value === index ? null : value))}
              />
            </div>
          </div>
          <figcaption>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
