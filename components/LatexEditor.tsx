'use client';

import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  theme?: 'light' | 'dark';
}

/**
 * LaTeX Editor Component
 * 
 * Monaco-powered code editor for LaTeX input with syntax highlighting.
 */
export default function LatexEditor({ value, onChange, theme = 'light' }: LatexEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  const handleEditorChange = (value: string | undefined) => {
    onChange(value || '');
  };

  return (
    <div className="h-full w-full border rounded-lg overflow-hidden">
      <Editor
        height="100%"
        defaultLanguage="latex"
        language="plaintext"
        value={value}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          wrappingStrategy: 'advanced',
          padding: { top: 10, bottom: 10 },
        }}
      />
    </div>
  );
}
