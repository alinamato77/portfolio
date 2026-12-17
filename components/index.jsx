/**
 * Mounts the site's React components onto server-authored HTML.
 * The HTML stays the no-JavaScript fallback and the source of the content;
 * each mount reads it, then renders the interactive version in its place.
 *
 * Build: npm run build  ->  js/components.js
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import ContentSelection from './ContentSelection.jsx';
import ContentVideos from './ContentVideos.jsx';
import DeviceSwap from './DeviceSwap.jsx';

/** Converts authored DOM nodes into React elements, keeping their attributes. */
function toReact(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const props = { key };
  for (const { name, value } of node.attributes) {
    if (name === 'class') props.className = value;
    else if (name === 'for') props.htmlFor = value;
    else if (name === 'style') props.style = styleObject(value);
    else if (name === 'open') props.open = true;
    else props[name] = value;
  }
  const children = Array.from(node.childNodes, (child, index) => toReact(child, index));
  return React.createElement(node.tagName.toLowerCase(), props, ...(children.length ? children : []));
}

function styleObject(text) {
  const style = {};
  for (const rule of text.split(';')) {
    const at = rule.indexOf(':');
    if (at < 0) continue;
    const prop = rule.slice(0, at).trim();
    const value = rule.slice(at + 1).trim();
    style[prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
  }
  return style;
}

function mountContentSelection(section) {
  const header = section.querySelector(':scope > .ds-section-head');
  if (!header) return;
  const title = header.querySelector('h2');
  const rows = section.querySelector(':scope > .content-selection-rows');
  const items = rows ? Array.from(rows.children, row => ({
    id: row.querySelector('h3').id || undefined,
    title: row.querySelector('h3').textContent,
    description: row.querySelector('p').textContent,
  })) : undefined;
  const children = Array.from(section.children)
    .filter(node => node !== header && node !== rows)
    .map((node, index) => toReact(node, index));
  createRoot(section).render(
    <ContentSelection
      eyebrow={header.querySelector('.ds-eyebrow')?.textContent}
      title={title.textContent}
      titleId={title.id}
      items={items}
    >
      {children}
    </ContentSelection>
  );
}

function mountContentVideos(host) {
  const items = Array.from(host.querySelectorAll('[data-video-item]'), node => {
    const video = node.querySelector('video');
    return {
      src: video.getAttribute('src'),
      poster: video.getAttribute('poster') || undefined,
      label: video.getAttribute('aria-label') || undefined,
      title: node.querySelector('h3').textContent,
      description: node.querySelector('figcaption p').textContent,
      aspectRatio: node.dataset.aspectRatio,
    };
  });
  const grid = host.querySelector('.content-videos-grid');
  const columns = grid && grid.style.getPropertyValue('--cv-columns').trim();
  createRoot(host).render(
    <ContentVideos items={items} initialIndex={Number(host.dataset.initialIndex || 0)} columns={columns || undefined} />
  );
}

function mountDeviceSwap(host) {
  const devices = Array.from(host.querySelectorAll('img'), img => ({
    name: img.dataset.device,
    src: img.getAttribute('src'),
    alt: img.getAttribute('alt'),
    width: img.getAttribute('width'),
    height: img.getAttribute('height'),
  }));
  createRoot(host).render(<DeviceSwap devices={devices} />);
}

document.querySelectorAll('[data-layout="content-selection"]').forEach(mountContentSelection);
document.querySelectorAll('[data-component="content-videos"]').forEach(mountContentVideos);
document.querySelectorAll('[data-component="device-swap"]').forEach(mountDeviceSwap);
