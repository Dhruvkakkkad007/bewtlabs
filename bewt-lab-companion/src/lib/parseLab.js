const headingPattern = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const commandPattern = /^\s*(?:[$>]\s*)?(?:npm|npx|node|git|cd|mkdir|nest|touch|curl|mongosh|mysql|psql|prisma|tsc|vite|rm|cp|mv|dir|ls|install|ng|yarn|pnpm|bun)\b/i;

function cleanMarkdown(value = '') {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*~]/g, '')
    .replace(/(^|\s)_([^_]+)_($|\s)/g, '$1$2$3')
    .replace(/^\s*(?:[-*+] |\d+\. )/gm, '')
    .replace(/^\s*#+\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSections(markdown) {
  const lines = markdown.split(/\r?\n/);
  const sections = [];
  let current = null;

  lines.forEach((line) => {
    const match = line.match(headingPattern);
    if (match && match[1].length === 2) {
      current = { title: cleanMarkdown(match[2]), markdown: [line] };
      sections.push(current);
    } else if (current) {
      current.markdown.push(line);
    }
  });

  return sections.map((section) => ({ ...section, markdown: section.markdown.join('\n') }));
}

function extractListItems(markdown) {
  const listItems = markdown
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*(?:[-*+] |\d+[.)] )\s*(?:\[[ xX]\]\s*)?(.+?)\s*$/)?.[1])
    .filter(Boolean)
    .map((text) => cleanMarkdown(text))
    .filter((text) => text.length > 0);
  const tableRows = markdown
    .split(/\r?\n/)
    .filter((line) => /^\s*\|/.test(line))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
  let taskColumn = 2;
  let hasHeader = false;
  const tableItems = [];

  for (const cells of tableRows) {
    if (cells.every((cell) => /^:?-{2,}:?$/.test(cell))) continue;
    const labels = cells.map((cell) => cleanMarkdown(cell).toLocaleLowerCase());
    const headerColumn = labels.findIndex((label) => /practical task|task|requirement|exercise|step|endpoint|objective/i.test(label));
    const looksLikeHeader = labels.some((label) => /^(?:#|type|component|task|requirement|step|exercise|key concept|practical task)/i.test(label));
    if (looksLikeHeader) {
      hasHeader = true;
      if (headerColumn >= 0) taskColumn = headerColumn;
      continue;
    }
    if (!hasHeader && !/^\d+\b/.test(cleanMarkdown(cells[0] || ''))) continue;
    const item = cleanMarkdown(cells[taskColumn] || cells[2] || cells[1] || '');
    if (item) tableItems.push(item);
  }
  return [...listItems, ...tableItems];
}

function extractConcepts(section) {
  const lines = section.markdown.split(/\r?\n/);
  const concepts = [];
  let current = null;

  for (const line of lines) {
    const heading = line.match(/^(#{3})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      if (current) concepts.push(current);
      current = { title: cleanMarkdown(heading[2]), markdown: [] };
    } else if (current) {
      current.markdown.push(line);
    }
  }
  if (current) concepts.push(current);

  return concepts.map((concept, index) => {
    const body = concept.markdown.join('\n');
    const text = body
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('```'))
      .join(' ');
    const description = cleanMarkdown(text).slice(0, 260);
    return {
      id: `concept-${index + 1}`,
      title: concept.title.replace(/^\d+[.)]?\s*/, ''),
      description: description || 'Explore the explanation and examples in this guide section.',
      markdown: body.trim(),
    };
  });
}

function extractCodeBlocks(markdown) {
  const blocks = [];
  const fencePattern = /```([^\r\n]*)\r?\n([\s\S]*?)```/g;
  let match;

  while ((match = fencePattern.exec(markdown))) {
    const before = markdown.slice(0, match.index);
    const headings = [...before.matchAll(/^#{1,6}\s+(.+)$/gm)];
    const language = match[1].trim().split(/\s+/)[0].toLowerCase();
    blocks.push({
      id: `block-${blocks.length + 1}`,
      language,
      label: headings.length ? cleanMarkdown(headings.at(-1)[1]) : 'Code example',
      code: match[2].replace(/\n$/, ''),
    });
  }
  return blocks;
}

function extractCommands(markdown, blocks) {
  const candidates = [];
  const shellLanguages = new Set(['bash', 'sh', 'shell', 'terminal', 'console', 'powershell', 'ps1', 'bat', 'cmd']);

  blocks.forEach((block) => {
    const lines = block.code.split(/\r?\n/);
    const commandLines = shellLanguages.has(block.language)
      ? lines.filter((line) => line.trim() && !line.trim().startsWith('#'))
      : lines.filter((line) => commandPattern.test(line));
    if (commandLines.length) {
      candidates.push({ id: block.id, label: block.label, code: commandLines.join('\n') });
    }
  });

  const inlineCommands = [...markdown.matchAll(/`((?:npm|npx|node|git|cd|mkdir|nest|mongosh|mysql|psql|prisma|yarn|pnpm)\s+[^`]+)`/gi)];
  inlineCommands.forEach((match, index) => candidates.push({ id: `inline-${index}`, label: 'Inline command', code: match[1] }));

  const seen = new Set();
  return candidates.filter((item) => {
    const normalized = item.code.trim();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}

export function parseLab(id, markdown) {
  const heading = markdown.match(/^#\s+Lab\s+(\d+)\s*:\s*(.+)$/m);
  const number = Number(heading?.[1] ?? id.match(/\d+/)?.[0] ?? 0);
  const title = cleanMarkdown(heading?.[2] ?? id.replaceAll('_', ' '))
    .replace(/\s*[—–-]\s*Student Reference Guide.*$/i, '')
    .trim();
  const sections = extractSections(markdown);
  const objectiveSection = sections.find((section) => /objectives?/i.test(section.title));
  const taskSections = sections.filter((section) => /task|checklist|laboratory exercises|lab exercises|practical exercises/i.test(section.title) && !/self-check|assessment|viva/i.test(section.title));
  const selfCheckSections = sections.filter((section) => /self-check|end-of-lab assessment|viva/i.test(section.title));
  const conceptSection = sections.find((section) => /concept breakdown|syntax reference|syntax patterns/i.test(section.title));
  const concepts = conceptSection ? extractConcepts(conceptSection) : [];
  const codeBlocks = extractCodeBlocks(markdown);
  const commands = extractCommands(markdown, codeBlocks);
  const summaryMatch = markdown.match(/^>\s*(?:\*\*)?How to use this guide:?\s*(?:\*\*)?\s*([\s\S]*?)(?=\r?\n\r?\n|\r?\n---)/m);
  const summary = cleanMarkdown(summaryMatch?.[1] ?? '') || `${title} reference guide for Backend Technology students.`;

  const categorized = (pattern) => sections.filter((section) => pattern.test(section.title));
  const expectedOutput = categorized(/expected output|sample output|output examples?/i);
  const troubleshooting = categorized(/common errors?|troubleshooting|common pitfalls|technical notes/i);
  const separatedTitles = new Set([...taskSections, ...selfCheckSections].map((section) => section.title));
  const firstSectionIndex = markdown.search(/^##\s+/m);
  const preamble = firstSectionIndex < 0 ? markdown : markdown.slice(0, firstSectionIndex);
  const additionalSections = sections.filter((section) => !separatedTitles.has(section.title));
  const referenceMarkdown = [preamble, ...additionalSections.map((section) => section.markdown)].filter((part) => part.trim()).join('\n\n');
  const shellLanguages = new Set(['bash', 'sh', 'shell', 'terminal', 'console', 'powershell', 'ps1', 'bat', 'cmd']);
  const snippets = codeBlocks.filter((block) => block.language && !shellLanguages.has(block.language) && !['text', 'txt', 'plain', 'plaintext', 'mermaid'].includes(block.language));

  return {
    id,
    number,
    title,
    summary: summary.length > 240 ? `${summary.slice(0, 237).trimEnd()}…` : summary,
    objectives: objectiveSection ? extractListItems(objectiveSection.markdown) : [],
    concepts,
    steps: taskSections.flatMap((section) => extractListItems(section.markdown)).map((text, index) => ({ id: `${id}-step-${index}`, text })),
    taskSections,
    selfCheckSections,
    snippets,
    commands,
    expectedOutput,
    troubleshooting,
    sections,
    markdown,
    referenceMarkdown,
  };
}
