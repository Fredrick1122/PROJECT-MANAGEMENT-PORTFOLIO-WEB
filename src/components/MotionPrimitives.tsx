import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { ArrowUp, Download, Loader2 } from 'lucide-react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 20,
}: ScrollRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

interface CountUpNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

export function CountUpNumber({
  value,
  prefix = '',
  suffix = '',
  durationMs = 700,
  className,
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimated.current) return;
    hasAnimated.current = true;

    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    setDisplayValue(0);
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [inView, value, durationMs, prefersReduced]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-[10px] bg-navy text-white border border-white/15 shadow-lg hover:bg-navy-card hover:border-teal-accent/60 hover:text-teal-accent flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

interface DownloadPortfolioButtonProps {
  variant?: 'hero' | 'footer';
  className?: string;
}

export function DownloadPortfolioButton({
  variant = 'hero',
  className = '',
}: DownloadPortfolioButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      // Lazy-load @react-pdf/renderer and PDF builder only when clicked
      const { downloadPortfolioPdf } = await import('../pdf/downloadPortfolioPdf');
      await downloadPortfolioPdf();
    } catch (err) {
      console.error('Failed to generate portfolio PDF:', err);
      setError('Could not generate the PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const baseStyles =
    variant === 'hero'
      ? 'inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-[10px] bg-navy-card text-white text-sm font-semibold border border-white/20 hover:border-teal-accent hover:text-teal-accent disabled:opacity-70 disabled:cursor-wait transition-colors whitespace-nowrap cursor-pointer'
      : 'inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] disabled:opacity-70 disabled:cursor-wait transition-colors whitespace-nowrap cursor-pointer';

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        aria-busy={loading}
        className={baseStyles}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{loading ? 'Preparing PDF…' : 'Download portfolio (PDF)'}</span>
      </button>
      {error && (
        <p role="alert" className="text-xs text-amber-accent">
          {error}
        </p>
      )}
    </div>
  );
}
