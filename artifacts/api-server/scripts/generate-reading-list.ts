import { mkdirSync, writeFileSync } from "node:fs";

import { getReadingList } from "../src/lib/reading-list";

const snapshot = await getReadingList();
const { result, failedSources } = snapshot;

if (result.feedCount + result.searchFallbackCount === 0) {
  console.error(
    `All ${result.sourceCount} engineering blog sources failed; refusing to write an empty snapshot.`,
  );
  console.error(JSON.stringify(failedSources, null, 2));
  process.exit(1);
}

const outFile = new URL(
  "../../engineering-reading-list/public/api/reading-list.json",
  import.meta.url,
);

mkdirSync(new URL(".", outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`);

const failedCount = failedSources.length;
console.log(
  `Wrote ${result.articles.length} articles from ${result.feedCount} feeds ` +
    `(+${result.searchFallbackCount} via news search) to ${outFile.pathname}` +
    (failedCount > 0 ? ` — ${failedCount} sources failed` : ""),
);
