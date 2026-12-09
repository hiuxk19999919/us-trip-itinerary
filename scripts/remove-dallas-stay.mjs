const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

function listCards(staysHtml) {
  return [
    ...staysHtml.matchAll(/<article class="frame stay-card">[\s\S]*?<\/article>/gi),
  ].map((m) => m[0]);
}

function summarize(articles) {
  return articles.map((a, i) => {
    const title = (a.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [, ""])[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .trim();
    const chipMatch = a.match(/class="chip[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const chip = chipMatch
      ? chipMatch[1].replace(/<[^>]+>/g, "").trim()
      : "(no chip)";
    return `${i + 1}. ${chip} | ${title}`;
  });
}

function stripDallas(staysHtml) {
  const articles = listCards(staysHtml);
  const kept = articles.filter((a) => {
    const text = a.replace(/<[^>]+>/g, " ");
    return !(
      /Homewood Suites by Hilton Dallas Downtown/i.test(text) ||
      (/Dallas\s*·\s*1\s*night/i.test(text) && /Homewood/i.test(text)) ||
      /data-tag-key="Dallas"/i.test(a)
    );
  });
  return {
    beforeCount: articles.length,
    afterCount: kept.length,
    beforeArticles: articles,
    kept,
    html: `\n        ${kept.join("\n\n        ")}\n      `,
  };
}

async function readStays() {
  const get = await fetch(`${DOC}?key=${API_KEY}`);
  const doc = await get.json();
  if (!get.ok) throw new Error(JSON.stringify(doc));
  const page = doc.fields?.page;
  const stays =
    page?.mapValue?.fields?.staticHtml?.mapValue?.fields?.stays?.stringValue ||
    "";
  return { doc, page, stays };
}

async function writeStays(page, staysHtml) {
  page.mapValue.fields.staticHtml.mapValue.fields.stays = {
    stringValue: staysHtml,
  };
  const patch = await fetch(
    `${DOC}?key=${API_KEY}&updateMask.fieldPaths=page`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { page } }),
    }
  );
  const text = await patch.text();
  if (!patch.ok) throw new Error(`${patch.status} ${text}`);
}

const first = await readStays();
console.log("before:");
console.log(summarize(listCards(first.stays)).join("\n"));

const stripped = stripDallas(first.stays);
if (stripped.beforeCount === stripped.afterCount) {
  console.log("No Dallas card found to remove.");
  process.exit(0);
}

console.log(
  `writing ${stripped.beforeCount} -> ${stripped.afterCount} cards...`
);
console.log("kept:\n" + summarize(stripped.kept).join("\n"));
await writeStays(first.page, stripped.html);

// Verify, and if a live client rewrote Dallas, strip once more.
for (let attempt = 1; attempt <= 3; attempt++) {
  await new Promise((r) => setTimeout(r, 800));
  const again = await readStays();
  const cards = listCards(again.stays);
  const hasDallas = cards.some((a) =>
    /Homewood Suites by Hilton Dallas Downtown|data-tag-key="Dallas"/i.test(a)
  );
  console.log(
    `verify #${attempt}: ${cards.length} cards, hasDallas=${hasDallas}`
  );
  console.log(summarize(cards).join("\n"));
  if (!hasDallas && cards.length <= 2) {
    console.log("OK: Dallas stay removed from Firebase.");
    process.exit(0);
  }
  const retry = stripDallas(again.stays);
  console.log("Dallas came back — rewriting again...");
  await writeStays(again.page, retry.html);
}

console.log(
  "WARNING: Dallas card keeps returning. Close the site tab (especially Edit mode) and run this script again."
);
process.exit(1);
