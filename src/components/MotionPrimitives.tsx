import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface NetworkInfoLike {
  effectiveType?: string;
  saveData?: boolean;
}

export function useMotionAllowed(): boolean {
  const prefersReduced = useReducedMotion();
  const [slowConnection, setSlowConnection] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: NetworkInfoLike };
    const conn = nav.connection;
    if (conn) {
      const check = () => {
        setSlowConnection(
          Boolean(conn.saveData) ||
            conn.effectiveType === 'slow-2g' ||
            conn.effectiveType === '2g',
        );
      };
      check();
    }
  }, []);

  return !prefersReduced && !slowConnection;
}

export function RevealOnScroll({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const allowed = useMotionAllowed();

  if (!allowed) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxLayer({
  children,
  offset = 60,
  className = '',
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  const isPositioned = className.includes('absolute') || className.includes('fixed');

  return (
    <div ref={ref} className={`${isPositioned ? '' : 'relative '}overflow-hidden ${className}`}>
      {allowed ? (
        <motion.div
          style={{ y }}
          className="relative w-full h-[136%] -top-[18%] will-change-transform"
        >
          {children}
        </motion.div>
      ) : (
        <div className="w-full h-full">{children}</div>
      )}
    </div>
  );
}

export function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const allowed = useMotionAllowed();
  const [value, setValue] = useState(target);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!allowed || started) {
      setValue(target);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '120px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [allowed, started, target]);

  useEffect(() => {
    if (!started || !allowed) {
      setValue(target);
      return;
    }

    const duration = 650;
    const start = performance.now();
    const startVal = target > 1900 ? target - 12 : Math.max(1, Math.floor(target * 0.45));

    let rafId = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, target, allowed]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}
