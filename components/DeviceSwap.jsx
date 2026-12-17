import React, { useState } from 'react';

/**
 * Two stacked device images. The front one is full size; the back one sits
 * behind it at 50% scale and 30% opacity. One click swaps them.
 */
export default function DeviceSwap({ devices }) {
  const [front, setFront] = useState(0);
  const other = (front + 1) % devices.length;

  return (
    <>
      <button
        type="button"
        className="device-swap"
        aria-label={`Show the ${devices[other].name} view`}
        onClick={() => setFront(other)}
      >
        {devices.map((device, index) => (
          <img
            key={device.src}
            className={'device-swap-img' + (index === front ? ' is-front' : '')}
            src={device.src}
            alt={device.alt}
            width={device.width}
            height={device.height}
            loading="lazy"
          />
        ))}
      </button>
      <figcaption className="device-swap-hint">
        Click to switch ·{' '}
        {devices.map((device, index) => (
          <React.Fragment key={device.name}>
            {index > 0 && ' / '}
            {index === front ? <b>{device.name}</b> : <span>{device.name}</span>}
          </React.Fragment>
        ))}
      </figcaption>
    </>
  );
}
