import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { findLab, labs } from '../data/labs.js';
import { useProgress } from '../state/ProgressContext.jsx';
import Accordion from '../components/Accordion.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Icon from '../components/Icon.jsx';
import MarkdownContent from '../components/MarkdownContent.jsx';
import ProgressBar from '../components/ProgressBar.jsx';

const sectionLink = (id, title, count) => ({ id, title, count });

export default function LabPage() {
  const { labId } = useParams();
  const [searchParams] = useSearchParams();
  const sectionTarget = searchParams.get('section');
  const lab = findLab(labId);
  const { getLabProgress, toggleStep, toggleLab } = useProgress();

  useEffect(() => {
    if (!sectionTarget) return undefined;
    const frame = window.requestAnimationFrame(() => document.getElementById(sectionTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => window.cancelAnimationFrame(frame);
  }, [labId, sectionTarget]);

  if (!lab) return <NotFoundLab />;

  const progress = getLabProgress(lab);
  const previous = labs.find((item) => item.number === lab.number - 1);
  const next = labs.find((item) => item.number === lab.number + 1);
  const otherSections = lab.sections.filter((section) => !/objectives?|concept breakdown|syntax reference|syntax patterns|task|checklist|laboratory exercises|lab exercises|practical exercises|self-check|end-of-lab assessment|viva|expected output|sample output|common errors?|troubleshooting|common pitfalls|technical notes/i.test(section.title));
  const toc = [
    sectionLink('objectives', 'Objectives', lab.objectives.length),
    sectionLink('concepts', 'Key concepts', lab.concepts.length),
    sectionLink('steps', 'Instructions', lab.steps.length),
    sectionLink('task-checklist', 'Lab tasks & hints', lab.taskSections.length),
    sectionLink('self-check', 'Self-check / viva', lab.selfCheckSections.length),
    sectionLink('snippets', 'Code snippets', lab.snippets.length),
    sectionLink('commands', 'Commands', lab.commands.length),
    sectionLink('expected-output', 'Expected output', lab.expectedOutput.length),
    sectionLink('troubleshooting', 'Troubleshooting', lab.troubleshooting.length),
    sectionLink('notes', 'Notes & references', otherSections.length),
    sectionLink('additional-guide', 'Additional material', null),
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mb-6 text-xs text-slate-400"><Link to="/" className="hover:text-moss dark:hover:text-lime">Course overview</Link><span className="mx-2">/</span>Lab {String(lab.number).padStart(2, '0')}</div>
      <header className="mb-8 rounded-[24px] border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/80 sm:p-8">
        <div className="flex flex-wrap items-center gap-2"><span className="rounded-lg bg-[#edf3ee] px-2.5 py-1 text-[11px] font-bold tracking-wide text-moss dark:bg-moss/20 dark:text-lime">LAB {String(lab.number).padStart(2, '0')}</span><span className="text-xs text-slate-400">Backend Technology</span></div>
        <div className="mt-4 grid gap-6 xl:grid-cols-[1fr_230px] xl:items-end">
          <div><h1 className="max-w-4xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{lab.title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-slate-500 dark:text-slate-400">{lab.summary}</p></div>
          <div className="rounded-2xl bg-[#f5f7f3] p-4 dark:bg-slate-800/70"><div className="mb-3 flex items-center justify-between text-xs"><span className="font-semibold">Lab progress</span><span className="text-slate-400">{progress.doneSteps}/{progress.totalSteps} steps</span></div><ProgressBar value={progress.doneSteps} max={progress.totalSteps} label="Steps completed" compact /><button type="button" onClick={() => toggleLab(lab.id)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${progress.isComplete ? 'bg-lime text-ink' : 'bg-ink text-white hover:bg-moss dark:bg-lime dark:text-ink dark:hover:bg-[#daf7a7]'}`}><Icon name={progress.isComplete ? 'check' : 'book'} size={15} />{progress.isComplete ? 'Marked complete' : 'Mark lab complete'}</button></div>
        </div>
      </header>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_210px]">
        <div className="min-w-0 space-y-4">
          <Accordion id="objectives" title="Objectives" eyebrow="What you’ll learn" count={lab.objectives.length} defaultOpen>
            {lab.objectives.length ? <ul className="space-y-3">{lab.objectives.map((objective, index) => <li key={`${index}-${objective}`} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#edf3ee] text-moss dark:bg-moss/20 dark:text-lime"><Icon name="check" size={12} /></span><span>{objective}</span></li>)}</ul> : <p className="text-sm text-slate-500 dark:text-slate-400">See the original guide below for this lab’s objectives.</p>}
          </Accordion>

          <Accordion id="concepts" title="Key concepts" eyebrow="Understand the building blocks" count={lab.concepts.length}>
            {lab.concepts.length ? <div className="space-y-3">{lab.concepts.map((concept) => <details key={concept.id} className="group rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"><summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">{concept.title}<span className="ml-2 text-xs font-normal text-slate-400">Read guide section</span></summary><p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{concept.description}</p><div className="mt-3 border-t border-slate-200 pt-2 dark:border-slate-800"><MarkdownContent>{concept.markdown}</MarkdownContent></div></details>)}</div> : <p className="text-sm text-slate-500 dark:text-slate-400">Open the full guide for the detailed topics and examples.</p>}
          </Accordion>

          <Accordion id="steps" title="Step-by-step instructions" eyebrow="Work through the lab" count={lab.steps.length}>
            {lab.steps.length ? <ol className="space-y-2">{lab.steps.map((step, index) => {
              const checked = progress.stepIsDone(step.id);
              return <li key={step.id}><label className={`flex cursor-pointer gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${checked ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}><input type="checkbox" checked={checked} onChange={() => toggleStep(lab.id, step.id)} className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#4f7569]" /><span className="flex-1 text-sm leading-6"><span className="mr-2 font-mono text-[11px] text-moss dark:text-lime">{String(index + 1).padStart(2, '0')}</span><span className={checked ? 'line-through' : ''}>{step.text}</span></span></label></li>;
            })}</ol> : <p className="text-sm text-slate-500 dark:text-slate-400">The guide does not include a separate task checklist. Use the full guide below to follow its exercise.</p>}
          </Accordion>

          <Accordion id="task-checklist" title="Lab tasks checklist & hints" eyebrow="From the supplied guide" count={lab.taskSections.length}>
            {lab.taskSections.length ? lab.taskSections.map((section, index) => <MarkdownContent key={`${section.title}-${index}`}>{section.markdown}</MarkdownContent>) : <p className="text-sm text-slate-500 dark:text-slate-400">The supplied guide has no separate task checklist or exercise section.</p>}
          </Accordion>

          <Accordion id="self-check" title="Self-check questions & viva" eyebrow="Review before you finish" count={lab.selfCheckSections.length}>
            {lab.selfCheckSections.length ? lab.selfCheckSections.map((section, index) => <MarkdownContent key={`${section.title}-${index}`}>{section.markdown}</MarkdownContent>) : <p className="text-sm text-slate-500 dark:text-slate-400">The supplied guide has no separate self-check or viva question section.</p>}
          </Accordion>

          <Accordion id="snippets" title="Code snippets" eyebrow="Copy and adapt" count={lab.snippets.length}>
            {lab.snippets.length ? lab.snippets.map((block) => <CodeBlock key={block.id} code={block.code} language={block.language} label={block.label} />) : <p className="text-sm text-slate-500 dark:text-slate-400">No fenced code examples were detected in this guide.</p>}
          </Accordion>

          <Accordion id="commands" title="Commands" eyebrow="Terminal reference" count={lab.commands.length}>
            {lab.commands.length ? lab.commands.map((command) => <CodeBlock key={command.id} code={command.code} language="bash" label={command.label} terminal />) : <p className="text-sm text-slate-500 dark:text-slate-400">No terminal commands were detected in this guide.</p>}
          </Accordion>

          <Accordion id="expected-output" title="Expected output" eyebrow="Check your result" count={lab.expectedOutput.length}>
            {lab.expectedOutput.length ? lab.expectedOutput.map((section, index) => <MarkdownContent key={`${section.title}-${index}`}>{section.markdown}</MarkdownContent>) : <p className="text-sm text-slate-500 dark:text-slate-400">The supplied guide does not define a separate expected-output section.</p>}
          </Accordion>

          <Accordion id="troubleshooting" title="Common errors & troubleshooting" eyebrow="When something goes wrong" count={lab.troubleshooting.length}>
            {lab.troubleshooting.length ? lab.troubleshooting.map((section, index) => <MarkdownContent key={`${section.title}-${index}`}>{section.markdown}</MarkdownContent>) : <p className="text-sm text-slate-500 dark:text-slate-400">The supplied guide does not define a separate troubleshooting section. Review its notes and full reference below.</p>}
          </Accordion>

          <Accordion id="notes" title="Notes & references" eyebrow="Additional material" count={otherSections.length}>
            {otherSections.length ? <div className="divide-y divide-slate-100 dark:divide-slate-800">{otherSections.map((section) => <details key={section.title} className="group py-3"><summary className="cursor-pointer list-none text-sm font-semibold [&::-webkit-details-marker]:hidden">{section.title}<Icon name="chevron" className="ml-2 inline-block text-slate-400 transition-transform group-open:rotate-180" size={15} /></summary><MarkdownContent>{section.markdown}</MarkdownContent></details>)}</div> : <p className="text-sm text-slate-500 dark:text-slate-400">The guide has no additional top-level notes or reference sections.</p>}
          </Accordion>

          <Accordion id="additional-guide" title="Additional guide material" eyebrow="Other sections from the supplied README">
            <MarkdownContent>{lab.referenceMarkdown}</MarkdownContent>
          </Accordion>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            {previous ? <Link to={`/labs/${previous.id}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:border-moss/50 dark:border-slate-800 dark:bg-slate-900">← Lab {String(previous.number).padStart(2, '0')} · Previous</Link> : <span />}
            {next ? <Link to={`/labs/${next.id}`} className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-moss dark:bg-lime dark:text-ink dark:hover:bg-[#daf7a7]">Next: Lab {String(next.number).padStart(2, '0')} <Icon name="arrow" size={16} /></Link> : <Link to="/" className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white dark:bg-lime dark:text-ink">Back to course</Link>}
          </div>
        </div>

        <aside className="hidden xl:block"><div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80"><p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">On this page</p><nav aria-label="Lab table of contents" className="space-y-1">{toc.map((item) => <button type="button" key={item.id} onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs text-slate-500 hover:bg-slate-50 hover:text-moss dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-lime"><span>{item.title}</span>{item.count != null && <span className="text-[10px] text-slate-400">{item.count}</span>}</button>)}</nav><div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800"><Link to="/reference" className="text-xs font-semibold text-moss hover:underline dark:text-lime">Open quick reference →</Link></div></div></aside>
      </div>
    </div>
  );
}

function NotFoundLab() {
  return <div className="mx-auto max-w-xl px-6 py-24 text-center"><p className="text-xs font-bold uppercase tracking-widest text-moss dark:text-lime">Lab not found</p><h1 className="mt-3 text-3xl font-semibold">That guide is not in this course.</h1><p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Choose one of the 30 supplied lab guides to continue.</p><Link to="/" className="mt-6 inline-block rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white dark:bg-lime dark:text-ink">Back to course overview</Link></div>;
}
