'use client';

import { useEffect, useState } from 'react';
import { History, Trash2, Copy } from 'lucide-react';
import { getHistory, clearHistory, removeFromHistory, ConversionHistory } from '@/lib/storage';

interface HistoryPanelProps {
  onSelectLatex: (latex: string) => void;
}

/**
 * History Panel Component
 * 
 * Displays and manages conversion history stored in localStorage.
 */
export default function HistoryPanel({ onSelectLatex }: HistoryPanelProps) {
  const [history, setHistory] = useState<ConversionHistory[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    setHistory(getHistory());
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      clearHistory();
      loadHistory();
    }
  };

  const handleRemoveItem = (id: string) => {
    removeFromHistory(id);
    loadHistory();
  };

  const handleSelectItem = (latex: string) => {
    onSelectLatex(latex);
    setIsOpen(false);
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-accent rounded-lg transition-colors"
        aria-label="View history"
      >
        <History className="h-5 w-5" />
        <span className="hidden sm:inline">History</span>
        {history.length > 0 && (
          <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
            {history.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-secondary border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-card border-b p-4 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <History className="h-5 w-5" />
                Conversion History
              </h3>
              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="text-destructive hover:text-destructive/80 text-sm flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>

            <div className="p-2">
              {history.length === 0 ? (
                <p className="text-muted-foreground text-center py-8 text-sm">
                  No conversion history yet
                </p>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="group relative p-3 hover:bg-accent rounded-lg transition-colors cursor-pointer"
                      onClick={() => handleSelectItem(item.latex)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <code className="text-sm block truncate">
                            {item.latex}
                          </code>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTimestamp(item.timestamp)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveItem(item.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
