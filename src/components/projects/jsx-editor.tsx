'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { DeviceFrame } from '@/components/device/device-frame';

interface JSXEditorProps {
  projectId: string;
  initialCode?: string;
}

const SAMPLE_JSX = `// Sample Interactive Component
// Your component will be rendered in the preview on the right

function App() {
  const [screen, setScreen] = React.useState('home');
  const [count, setCount] = React.useState(0);

  const colors = {
    background: '#09090b',
    surface: '#18181b',
    gold: '#D4A84B',
    textPrimary: '#fafafa',
    textMuted: '#71717a',
    border: 'rgba(255, 255, 255, 0.1)',
  };

  if (screen === 'home') {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: colors.textPrimary, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
        <h1 style={{ fontSize: 24, marginBottom: 8, fontWeight: 500 }}>Welcome</h1>
        <p style={{ color: colors.textMuted, marginBottom: 32 }}>Interactive prototype demo</p>
        <button
          onClick={() => setScreen('counter')}
          style={{
            padding: '16px 32px',
            backgroundColor: colors.gold,
            color: colors.background,
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, textAlign: 'center', color: colors.textPrimary, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <button
        onClick={() => setScreen('home')}
        style={{
          background: 'none',
          border: 'none',
          color: colors.textMuted,
          cursor: 'pointer',
          marginBottom: 24,
          fontSize: 14
        }}
      >
        ← Back
      </button>
      <h2 style={{ fontSize: 20, marginBottom: 24 }}>Counter Demo</h2>
      <div style={{ fontSize: 64, marginBottom: 24 }}>{count}</div>
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
        <button
          onClick={() => setCount(c => c - 1)}
          style={{
            width: 48,
            height: 48,
            backgroundColor: colors.surface,
            color: colors.textPrimary,
            border: \`1px solid \${colors.border}\`,
            borderRadius: 8,
            fontSize: 24,
            cursor: 'pointer'
          }}
        >
          -
        </button>
        <button
          onClick={() => setCount(c => c + 1)}
          style={{
            width: 48,
            height: 48,
            backgroundColor: colors.gold,
            color: colors.background,
            border: 'none',
            borderRadius: 8,
            fontSize: 24,
            cursor: 'pointer'
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}`;

export function JSXEditor({ projectId, initialCode }: JSXEditorProps) {
  const { addToast } = useToast();
  const [code, setCode] = useState(initialCode || SAMPLE_JSX);
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const saveCode = useCallback(async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsx_code: code }),
      });

      if (!response.ok) {
        throw new Error('Failed to save');
      }

      addToast('Component saved successfully!', 'success');
    } catch {
      addToast('Failed to save component', 'error');
    } finally {
      setSaving(false);
    }
  }, [projectId, code, addToast]);

  // Generate preview HTML
  const generatePreviewHTML = useCallback(() => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background-color: #09090b;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
    }
    #root { min-height: 100vh; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    try {
      ${code}

      // Try to find and render the component
      const ComponentToRender = typeof App !== 'undefined' ? App :
                                typeof WellnessApp !== 'undefined' ? WellnessApp :
                                typeof Prototype !== 'undefined' ? Prototype : null;

      if (ComponentToRender) {
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<ComponentToRender />);
      } else {
        document.getElementById('root').innerHTML = '<div style="padding: 24px; text-align: center; color: #71717a;">No App, WellnessApp, or Prototype component found</div>';
      }
    } catch (err) {
      document.getElementById('root').innerHTML = '<div style="padding: 24px; color: #ef4444; background: rgba(239,68,68,0.1); border-radius: 8px; margin: 16px;"><strong>Error:</strong> ' + err.message + '</div>';
      window.parent.postMessage({ type: 'error', message: err.message }, '*');
    }
  </script>
</body>
</html>`;
  }, [code]);

  // Handle messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'error') {
        setError(event.data.message);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Refresh preview
  const refreshPreview = useCallback(() => {
    setError(null);
    setPreviewKey((k) => k + 1);
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCode(content);
      setError(null);
      setPreviewKey((k) => k + 1);
    };
    reader.readAsText(file);
  }, []);

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400">
            ⚡ Advanced Mode
          </span>
          <h2 className="text-lg font-medium text-text-primary">Component Code</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </Button>
          <label className="cursor-pointer px-3 py-1.5 text-sm bg-surface text-text-primary border border-border hover:bg-surface-elevated rounded-md font-medium transition-colors">
            <input
              type="file"
              accept=".jsx,.js,.tsx,.ts"
              onChange={handleFileUpload}
              className="hidden"
            />
            Upload .jsx
          </label>
          <Button onClick={saveCode} disabled={saving} size="sm">
            {saving ? 'Saving...' : 'Save Component'}
          </Button>
        </div>
      </div>

      <div className={`grid ${showPreview ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {/* Code Editor */}
        <div className="border-r border-border">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            placeholder="// Paste your React component here..."
            className="w-full h-[600px] bg-[#0d0d0f] text-text-primary font-mono text-sm p-4 resize-none outline-none"
            style={{ tabSize: 2 }}
          />
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div className="bg-background-subtle p-6 flex flex-col items-center">
            <div className="flex items-center gap-4 mb-4 w-full justify-between">
              <h3 className="text-sm text-text-muted uppercase tracking-wide">Live Preview</h3>
              <Button variant="ghost" size="sm" onClick={refreshPreview}>
                ↻ Refresh
              </Button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-error/10 border border-error rounded-lg text-error text-sm w-full">
                {error}
              </div>
            )}

            <DeviceFrame className="max-w-sm w-full">
              <iframe
                key={previewKey}
                ref={iframeRef}
                srcDoc={generatePreviewHTML()}
                className="w-full h-full border-0 bg-background"
                sandbox="allow-scripts"
                title="Component Preview"
              />
            </DeviceFrame>

            <p className="text-xs text-text-muted mt-4 text-center">
              Component renders live. Export <code className="bg-surface-elevated px-1 rounded">App</code>,{' '}
              <code className="bg-surface-elevated px-1 rounded">WellnessApp</code>, or{' '}
              <code className="bg-surface-elevated px-1 rounded">Prototype</code>.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}