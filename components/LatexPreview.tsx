'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface LatexPreviewProps {
  latex: string;
}

/**
 * LaTeX Preview Component
 * 
 * Renders LaTeX equations in real-time using KaTeX with debouncing.
 */
export default function LatexPreview({ latex }: LatexPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [debouncedLatex, setDebouncedLatex] = useState(latex);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounce latex input (300ms delay)
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setDebouncedLatex(latex);
    }, 300);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [latex]);

  // Render when debounced latex changes
  useEffect(() => {
    if (!containerRef.current) return;

    try {
      // Clean LaTeX string (remove $ delimiters if present)
      const cleanLatex = debouncedLatex.trim().replace(/^\$+|\$+$/g, '');

      if (!cleanLatex) {
        containerRef.current.innerHTML = '<p class="text-muted-foreground text-center py-8">Enter LaTeX to see preview</p>';
        return;
      }

      // Render with KaTeX
      katex.render(cleanLatex, containerRef.current, {
        displayMode: true,
        throwOnError: false,
        errorColor: '#ef4444',
        strict: false,
        trust: false,
        macros: {
          '\\f': '#1f(#2)',
        },
      });
    } catch (error) {
      if (containerRef.current) {
        containerRef.current.innerHTML = `<p class="text-destructive text-sm">Error: ${
          error instanceof Error ? error.message : 'Invalid LaTeX'
        }</p>`;
      }
    }
  }, [debouncedLatex]);

  return (
    <div className="w-full h-full flex items-center justify-center p-8 bg-secondary rounded-lg border">
      <div
        ref={containerRef}
        className="katex-preview text-foreground"
        style={{ fontSize: '1.5rem' }}
      />
    </div>
  );
}
