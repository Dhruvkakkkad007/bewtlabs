import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock.jsx';

export default function MarkdownContent({ children }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children: codeChild }) {
            const codeElement = React.Children.toArray(codeChild).find((child) => React.isValidElement(child));
            const className = codeElement?.props?.className || '';
            const language = className.match(/language-([\w-]+)/)?.[1] || 'text';
            const code = String(codeElement?.props?.children ?? '').replace(/\n$/, '');
            return <CodeBlock code={code} language={language} />;
          },
          code({ className, children: code, ...props }) {
            return <code className={`${className || ''} rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.88em] text-moss dark:bg-slate-800 dark:text-lime`} {...props}>{code}</code>;
          },
          h1: ({ children: content }) => <h2 className="mb-3 mt-8 text-2xl font-semibold tracking-tight text-ink dark:text-white">{content}</h2>,
          h2: ({ children: content }) => <h3 className="mb-3 mt-7 text-xl font-semibold tracking-tight text-ink dark:text-white">{content}</h3>,
          h3: ({ children: content }) => <h4 className="mb-2 mt-5 text-base font-semibold text-ink dark:text-white">{content}</h4>,
          p: ({ children: content }) => <p className="my-3 leading-7 text-slate-600 dark:text-slate-300">{content}</p>,
          ul: ({ children: content }) => <ul className="my-3 list-disc space-y-2 pl-6 text-slate-600 marker:text-moss dark:text-slate-300 dark:marker:text-lime">{content}</ul>,
          ol: ({ children: content }) => <ol className="my-3 list-decimal space-y-2 pl-6 text-slate-600 marker:font-semibold marker:text-moss dark:text-slate-300 dark:marker:text-lime">{content}</ol>,
          li: ({ children: content }) => <li className="pl-1 leading-7">{content}</li>,
          blockquote: ({ children: content }) => <blockquote className="my-4 border-l-2 border-moss pl-4 text-slate-500 dark:border-lime dark:text-slate-300">{content}</blockquote>,
          table: ({ children: content }) => <div className="my-4 overflow-x-auto"><table className="min-w-full border-collapse text-left text-sm">{content}</table></div>,
          th: ({ children: content }) => <th className="border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-700">{content}</th>,
          td: ({ children: content }) => <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">{content}</td>,
          a: ({ href, children: content }) => <a href={href} target="_blank" rel="noreferrer" className="font-medium text-moss underline decoration-moss/30 underline-offset-4 hover:decoration-moss dark:text-lime dark:decoration-lime/30">{content}</a>,
          hr: () => <hr className="my-6 border-slate-200 dark:border-slate-700" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
