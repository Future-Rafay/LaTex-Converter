/**
 * Local Storage utilities for conversion history
 */

export interface ConversionHistory {
  id: string;
  latex: string;
  timestamp: number;
}

const HISTORY_KEY = 'latex-converter-history';
const MAX_HISTORY = 20;

/**
 * Get conversion history from local storage
 */
export function getHistory(): ConversionHistory[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading history:', error);
    return [];
  }
}

/**
 * Add conversion to history
 * Prevents duplicate consecutive entries
 */
export function addToHistory(latex: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getHistory();
    
    // Normalize LaTeX (trim and remove multiple spaces)
    const normalizedLatex = latex.trim().replace(/\s+/g, ' ');
    
    // Check if the most recent entry is the same (prevent duplicates)
    if (history.length > 0 && history[0].latex.trim().replace(/\s+/g, ' ') === normalizedLatex) {
      return; // Don't add duplicate
    }
    
    const newEntry: ConversionHistory = {
      id: Date.now().toString(),
      latex: normalizedLatex,
      timestamp: Date.now(),
    };
    
    // Add to beginning and limit size
    const updatedHistory = [newEntry, ...history].slice(0, MAX_HISTORY);
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error saving to history:', error);
  }
}

/**
 * Clear conversion history
 */
export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}

/**
 * Remove specific item from history
 */
export function removeFromHistory(id: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getHistory();
    const updatedHistory = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error removing from history:', error);
  }
}
