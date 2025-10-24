'use client';

import { useState, useEffect } from 'react';
import { Download, Loader2, Copy, Check, FileText, Github } from 'lucide-react';
import LatexEditor from '@/components/LatexEditor';
import LatexPreview from '@/components/LatexPreview';
import ThemeToggle from '@/components/ThemeToggle';
import HistoryPanel from '@/components/HistoryPanel';
import { convertLatexToWord, convertLatexToMathML, downloadBlob } from '@/lib/api';
import { addToHistory } from '@/lib/storage';

const EXAMPLE_EQUATIONS = [
  'E = mc^2',
  '\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  '\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}',
  '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}',
];

export default function Home() {
  const [latex, setLatex] = useState('E = mc^2');
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mathmlCopied, setMathmlCopied] = useState(false);

  useEffect(() => {
    // Sync theme
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Set initial theme
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');

    return () => observer.disconnect();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Enter or Cmd+Enter to convert
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!isConverting && latex.trim()) {
          handleConvert();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [latex, isConverting]);

  const handleConvert = async () => {
    if (!latex.trim()) {
      setError('Please enter a LaTeX equation');
      return;
    }

    setIsConverting(true);
    setError(null);
    setSuccess(false);

    try {
      const blob = await convertLatexToWord(latex);
      downloadBlob(blob, 'equation.docx');
      addToHistory(latex);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Conversion failed';
      setError(errorMessage);
      // Log for debugging
      console.error('Conversion error:', err);
    } finally {
      setIsConverting(false);
    }
  };

  const handleCopyMathML = async () => {
    try {
      const result = await convertLatexToMathML(latex);
      await navigator.clipboard.writeText(result.mathml);
      setMathmlCopied(true);
      setTimeout(() => setMathmlCopied(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to copy MathML');
    }
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">LaTeX to Word</h1>
                <p className="text-sm text-muted-foreground">Convert equations to editable .docx</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <HistoryPanel onSelectLatex={setLatex} />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">LaTeX Input</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyMathML}
                  className="text-sm px-3 py-1.5 bg-secondary hover:bg-accent rounded-md transition-colors flex items-center gap-2"
                  disabled={!latex.trim()}
                  aria-label="Copy MathML XML to clipboard"
                  title="Copy MathML XML"
                >
                  {mathmlCopied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy MathML
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="h-[400px]">
              <LatexEditor
                value={latex}
                onChange={setLatex}
                theme={theme}
              />
            </div>

            {/* Examples */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Examples:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_EQUATIONS.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setLatex(example)}
                    className="text-xs px-3 py-1.5 bg-secondary hover:bg-accent rounded-md transition-colors font-mono"
                    aria-label={`Load example: ${example}`}
                    title={example}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            {/* Convert Button */}
            <button
              onClick={handleConvert}
              disabled={isConverting || !latex.trim()}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              aria-label={isConverting ? 'Converting LaTeX to Word' : 'Convert LaTeX to Word'}
              title="Convert to Word (Ctrl+Enter)"
            >
              {isConverting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Converting...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  Convert to Word
                </>
              )}
            </button>

            {/* Status Messages */}
            {error && (
              <div 
                className="p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm animate-fadeIn"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            {success && (
              <div 
                className="p-4 bg-green-500/10 border border-green-500 rounded-lg text-green-600 dark:text-green-400 text-sm animate-fadeIn flex items-center gap-2"
                role="status"
                aria-live="polite"
              >
                <Check className="h-5 w-5" aria-hidden="true" />
                Successfully converted! Download should start automatically.
              </div>
            )}
          </div>

          {/* Right Panel - Preview */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Preview</h2>
            <div className="h-[400px]">
              <LatexPreview latex={latex} />
            </div>

            {/* Info Card */}
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <h3 className="font-semibold text-sm">How it works:</h3>
              <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                <li>Enter your LaTeX equation in the editor</li>
                <li>Preview renders in real-time with KaTeX</li>
                <li>Click "Convert to Word" to generate .docx</li>
                <li>Open in Word and edit the equation natively</li>
              </ol>
            </div>

            {/* Features */}
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <h3 className="font-semibold text-sm">Features:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>✓ Real-time LaTeX preview</li>
                <li>✓ Editable Word equations (OMML format)</li>
                <li>✓ Conversion history tracking</li>
                <li>✓ MathML XML export</li>
                <li>✓ Dark mode support</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>
            Built with Next.js, FastAPI, and KaTeX
          </p>
          <p className="mt-2">
            Convert LaTeX equations to editable Microsoft Word format (.docx)
          </p>
        </footer>
      </div>
    </main>
  );
}
