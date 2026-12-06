import { useState } from 'react';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-light';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import Icon from './Icon.jsx';

[
  ['bash', bash],
  ['css', css],
  ['javascript', javascript],
  ['json', json],
  ['jsx', jsx],
  ['markup', markup],
  ['sql', sql],
  ['tsx', tsx],
  ['typescript', typescript],
].forEach(([name, grammar]) => SyntaxHighlighter.registerLanguage(name, grammar));
SyntaxHighlighter.alias('markup', ['html', 'xml', 'svg']);

const grammarAliases = { env: 'bash', prisma: 'typescript' };

export default function CodeBlock({ code, language = 'text', label, terminal = false }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-slate-800 bg-[#172120] text-slate-100">
      <div className="flex min-h-11 items-center justify-between gap-4 border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-300">
          <span className={`h-2 w-2 shrink-0 rounded-full ${terminal ? 'bg-lime' : 'bg-sky-300'}`} />
          <span className="truncate">{label || (terminal ? 'Terminal' : language || 'Code')}</span>
        </div>
        <button type="button" onClick={copyCode} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Copy code to clipboard">
          <Icon name={copied ? 'check' : 'code'} size={14} />{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter language={grammarAliases[language] || language || 'text'} style={oneDark} customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.82rem', lineHeight: '1.65', overflowX: 'auto' }} wrapLongLines>
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
