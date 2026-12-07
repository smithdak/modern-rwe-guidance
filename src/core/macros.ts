const GUIDE_REF_REGEX = /\{\{\s*GUIDE_REF\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*\}\}/g;

export function extractGuideRefs(markdown: string): string[] {
  const refs: string[] = [];
  const regex = new RegExp(GUIDE_REF_REGEX.source, "g");
  let match: RegExpExecArray | null = regex.exec(markdown);
  while (match !== null) {
    refs.push(match[2]);
    match = regex.exec(markdown);
  }
  return refs;
}

export function expandGuideRefs(
  markdown: string,
  validIds: Set<string>,
  sourceLabel: string,
): string {
  return markdown.replace(
    new RegExp(GUIDE_REF_REGEX.source, "g"),
    (_full, _quote: string, targetId: string) => {
      if (!validIds.has(targetId)) {
        throw new Error(
          `Broken GUIDE_REF('${targetId}') in ${sourceLabel}: unknown guide ID`,
        );
      }
      return `\`${targetId}\` (\`modern-rwe-guidance retrieve ${targetId}\`)`;
    },
  );
}
