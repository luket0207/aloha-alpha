import { useLayoutEffect, useRef, useState } from 'react';
import { organicPanelPaths } from './organicPanel.js';
import './OrganicPanel.scss';

export default function OrganicPanel({ className, fillClassName, separatorClassName, shape }) {
  const layerRef = useRef(null);
  const depthRef = useRef(null);
  const [size, setSize] = useState(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const depthProbe = depthRef.current;
    function measure() {
      const { width, height } = layer.getBoundingClientRect();
      const { height: depth } = depthProbe.getBoundingClientRect();
      setSize((previous) => previous?.width === width && previous.height === height && previous.depth === depth
        ? previous
        : { width, height, depth });
    }

    measure();
    if (!('ResizeObserver' in window)) {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    observer.observe(depthProbe);
    return () => observer.disconnect();
  }, []);

  const paths = size?.width && size.height && size.depth ? organicPanelPaths(shape, size) : null;
  return (
    <span aria-hidden="true" className={className} ref={layerRef}>
      <span className="organic-panel__depth" ref={depthRef} />
      {paths && (
        <svg className="organic-panel__svg" focusable="false" viewBox={`0 0 ${size.width} ${size.height}`}>
          <path className={fillClassName} d={paths.outline} />
          {separatorClassName && <path className={separatorClassName} d={paths.separator} vectorEffect="non-scaling-stroke" />}
        </svg>
      )}
    </span>
  );
}
