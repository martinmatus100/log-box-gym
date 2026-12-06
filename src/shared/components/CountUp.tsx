import { useEffect, useState } from 'react';

interface CountUpProps {
  value: number;
  format?: (n: number) => string;
  duration?: number;
}

/**
 * Número que sube desde 0 hasta su valor, como la lectura de poder del rastreador.
 * Si el usuario pidió reducir el movimiento, muestra el valor directo.
 */
export function CountUp({ value, format = String, duration = 900 }: CountUpProps) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // ease-out: sube rápido y frena al llegar
      setShown(progress === 1 ? value : value * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  // Durante la animación se muestran enteros; al terminar, el valor exacto (ej. 102.5)
  return <>{format(shown === value ? value : Math.round(shown))}</>;
}
