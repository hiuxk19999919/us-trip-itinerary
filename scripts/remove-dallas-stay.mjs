const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const get = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await get.json();
if (!get.ok) {
  console.error(doc);
  process.exit(1);
}

const page = doc.fields?.page;
const staticHtml = page?.mapValue?.fields?.staticHtml?.mapValue?.fields;
if (!staticHtml?.stays?.stringValue) {
  console.log("no page.staticHtml.stays");
  process.exit(0);
}

const before = staticHtml.stays.stringValue;
const articles = [...before.matchAll(/<article class="frame stay-card">[\s\S]*?<\/article>/gi)].map(
  (m) => m[0]
);

console.log("found stay cards:", articles.length);
articles.forEach((a, i) => {
  const title = (a.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [, ""])[1]
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .trim();
  const chip = (a.match(/class="chip[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || [, ""])[1]
    .replace(/<[^>]+>/g, "")
    .trim();
  console.log(`  ${i + 1}. ${chip || "(no chip)"} | ${title}`);
});

const kept = articles.filter((a) => {
  const text = a.replace(/<[^>]+>/g, " ");
  const isDallasHomewood =
    /Homewood Suites by Hilton Dallas Downtown/i.test(text) ||
    (/Dallas\s*·\s*1\s*night/i.test(text) && /Homewood/i.test(text));
  return !isDallasHomewood;
});

if (kept.length === articles.length) {
  console.log("Dallas Homewood card not found in Firebase stays — nothing removed");
  process.exit(0);
}

const after = `\n        ${kept.join("\n\n        ")}\n      `;
staticHtml.stays = { stringValue: after };

const patch = await fetch(`${DOC}?key=${API_KEY}&updateMask.fieldPaths=page`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ fields: { page } }),
});
const text = await patch.text();
if (!patch.ok) {
  console.error(patch.status, text);
  process.exit(1);
}

console.log(`removed Dallas stay: ${articles.length} -> ${kept.length} cards`);
