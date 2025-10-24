/**
 * API Client for LaTeX to Word Converter Backend
 * 
 * Handles all API requests to the FastAPI backend including
 * LaTeX conversion, health checks, and file downloads.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number = REQUEST_TIMEOUT
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout - please try again');
    }
    throw error;
  }
}

/**
 * Parse error response safely
 */
async function parseErrorResponse(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const error = await response.json();
      return error.detail || error.message || 'An error occurred';
    }
    const text = await response.text();
    return text || `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

/**
 * Retry fetch with exponential backoff
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number = MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetchWithTimeout(url, options);
      
      // Don't retry on client errors (4xx)
      if (response.status >= 400 && response.status < 500) {
        return response;
      }
      
      // Retry on server errors (5xx)
      if (response.status >= 500 && i < retries - 1) {
        await sleep(RETRY_DELAY * Math.pow(2, i));
        continue;
      }
      
      return response;
    } catch (error) {
      lastError = error as Error;
      
      // Network error - retry
      if (i < retries - 1) {
        await sleep(RETRY_DELAY * Math.pow(2, i));
        continue;
      }
    }
  }
  
  throw lastError || new Error('Request failed after retries');
}

/**
 * Convert LaTeX equation to Word document
 * 
 * @param latex - LaTeX equation string
 * @returns Blob containing the .docx file
 */
export async function convertLatexToWord(latex: string): Promise<Blob> {
  try {
    const response = await fetchWithRetry(`${API_URL}/convert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ latex }),
    });

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      throw new Error(errorMessage);
    }

    return await response.blob();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to convert LaTeX to Word. Please check your connection and try again.');
  }
}

/**
 * Convert LaTeX to MathML XML
 * 
 * @param latex - LaTeX equation string
 * @returns Object containing latex and mathml strings
 */
export async function convertLatexToMathML(latex: string): Promise<{
  latex: string;
  mathml: string;
}> {
  try {
    const response = await fetchWithRetry(`${API_URL}/convert/mathml`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ latex }),
    });

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to convert LaTeX to MathML. Please check your connection and try again.');
  }
}

/**
 * Convert multiple LaTeX equations to a single Word document
 * 
 * @param equations - Array of LaTeX equation strings
 * @returns Blob containing the .docx file
 */
export async function convertBatchLatexToWord(
  equations: string[]
): Promise<Blob> {
  try {
    const response = await fetchWithRetry(`${API_URL}/convert/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(equations.map(latex => ({ latex }))),
    }, 2); // Fewer retries for batch operations

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      throw new Error(errorMessage);
    }

    return await response.blob();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to convert batch LaTeX. Please check your connection and try again.');
  }
}

/**
 * Check backend health status
 * 
 * @returns Health status object
 */
export async function checkHealth(): Promise<{
  status: string;
  version: string;
}> {
  try {
    const response = await fetchWithTimeout(`${API_URL}/health`, {}, 5000);

    if (!response.ok) {
      throw new Error('Health check failed');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Backend is not responding. Please check if the server is running.');
  }
}

/**
 * Download blob as file
 * 
 * @param blob - File blob
 * @param filename - Desired filename
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
