const GUIDE_REF_REGEX = /\{\{\s*GUIDE_REF\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*\}\}/g;

export function extractGuideRefs(markdown        )           {
  const refs           = [];
  const regex = new RegExp(GUIDE_REF_REGEX.source, "g");
  let match                         = regex.exec(markdown);
  while (match !== null) {
    refs.push(match[2]);
    match = regex.exec(markdown);
  }
  return refs;
}

export function expandGuideRefs(
  markdown        ,
  validIds             ,
  sourceLabel        ,
)         {
  return markdown.replace(
    new RegExp(GUIDE_REF_REGEX.source, "g"),
    (_full, _quote        , targetId        ) => {
      if (!validIds.has(targetId)) {
        throw new Error(
          `Broken GUIDE_REF('${targetId}') in ${sourceLabel}: unknown guide ID`,
        );
      }
      return `\`${targetId}\` (\`modern-rwe-guidance retrieve ${targetId}\`)`;
    },
  );
}
