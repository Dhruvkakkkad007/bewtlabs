export function searchLabs(labs, query) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [];

  return labs.flatMap((lab) => {
    const titleMatches = lab.title.toLocaleLowerCase().includes(needle);
    const conceptMatches = lab.concepts.filter((concept) => `${concept.title} ${concept.description}`.toLocaleLowerCase().includes(needle));
    const commandMatches = lab.commands.filter((command) => command.code.toLocaleLowerCase().includes(needle));
    const summaryMatches = lab.summary.toLocaleLowerCase().includes(needle);
    if (!titleMatches && !conceptMatches.length && !commandMatches.length && !summaryMatches) return [];
    return [{ lab, titleMatches, conceptMatches, commandMatches, summaryMatches }];
  });
}
