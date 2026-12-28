import React, { useEffect, useMemo, useRef } from 'react';

export interface SplitLine {
  text: string;
  className?: string;
}

interface SplitCharsProps {
  lines: SplitLine[];
  active: boolean;
  as?: 'h1' | 'h2';
  className?: string;
  reducedMotion?: boolean;
}

/**
 * Splits headline lines into per-character `.vh-ch` spans that blur-reveal
 * with Cliff House timing (`li * 30 + i * 8` ms).
 */
export const SplitChars: React.FC<SplitCharsProps> = ({
  lines,
  active,
  as = 'h1',
  className = '',
  reducedMotion = false,
}) => {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const timersRef = useRef<number[]>([]);

  const splitLines = useMemo(
    () =>
      lines.map((line) => ({
        className: line.className ?? '',
        chars: Array.from(line.text),
      })),
    [lines]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const lineEls = root.querySelectorAll<HTMLElement>('[data-split-line]');

    if (reducedMotion) {
      lineEls.forEach((lineEl) => {
        lineEl.querySelectorAll<HTMLElement>('.vh-ch').forEach((ch) => ch.classList.add('in'));
      });
      return;
    }

    if (!active) {
      lineEls.forEach((lineEl) => {
        lineEl.querySelectorAll<HTMLElement>('.vh-ch').forEach((ch) => ch.classList.remove('in'));
      });
      return;
    }

    lineEls.forEach((lineEl, li) => {
      const chars = lineEl.querySelectorAll<HTMLElement>('.vh-ch');
      chars.forEach((ch, ci) => {
        const delay = li * 30 + ci * 8;
        const tid = window.setTimeout(() => {
          ch.classList.add('in');
        }, delay);
        timersRef.current.push(tid);
      });
    });

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [active, reducedMotion, splitLines]);

  const Tag = as;

  return (
    <Tag ref={rootRef} className={className} aria-label={lines.map((l) => l.text).join(' ')}>
      {splitLines.map((line, li) => (
        <span key={li} data-split-line className={line.className} aria-hidden="true">
          {line.chars.map((char, ci) => (
            <span key={ci} className={`vh-ch${reducedMotion ? ' in' : ''}`}>
              {char}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
};
