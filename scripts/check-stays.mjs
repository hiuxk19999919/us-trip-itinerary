const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const get = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await get.json();
if (!get.ok) {
  console.error(doc);
  process.exit(1);
}

const stays =
  doc.fields?.page?.mapValue?.fields?.staticHtml?.mapValue?.fields?.stays
    ?.stringValue || "";
const articles = [
  ...stays.matchAll(/<article class="frame stay-card">[\s\S]*?<\/article>/gi),
].map((m) => m[0]);

console.log("stay cards:", articles.length);
articles.forEach((a, i) => {
  const title = (a.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [, ""])[1]
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .trim();
  const chipMatch = a.match(/class="chip[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
  const chip = chipMatch
    ? chipMatch[1].replace(/<[^>]+>/g, "").trim()
    : "(no chip)";
  console.log(`${i + 1}. ${chip} | ${title}`);
});
console.log(
  "has Homewood Dallas:",
  /Homewood Suites by Hilton Dallas Downtown/i.test(stays)
);
