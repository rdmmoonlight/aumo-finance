import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

function renderFatalError(title: string, detail: unknown) {
  const message =
    detail instanceof Error
      ? `${detail.name}: ${detail.message}\n${detail.stack ?? ''}`
      : String(detail ?? 'Unknown error');

  console.error(`[Renderer Fatal] ${title}:`, detail);

  const root = document.getElementById('root');
  if (root && !root.hasChildNodes()) {
    const pre = document.createElement('pre');
    pre.style.cssText =
      'padding:16px;margin:16px;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word;color:#dc2626;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;';
    pre.textContent = `[${title}]\n${message}`;
    root.appendChild(pre);
  }
}

window.addEventListener('error', (event) => {
  renderFatalError('Uncaught Error', event.error || event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  renderFatalError('Unhandled Promise Rejection', event.reason);
});

const rootElement = document.getElementById('root')!;
if (!rootElement.innerHTML) {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    renderFatalError('React Root Render Error', err);
  }
}
