const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

function extractBalancedDiv(html, startIdx) {
  if (startIdx < 0) return null;
  const openEnd = html.indexOf(">", startIdx);
  if (openEnd < 0) return null;
  let i = openEnd + 1;
  let depth = 1;
  while (i < html.length && depth > 0) {
    if (html.startsWith("<div", i)) {
      depth += 1;
      i = html.indexOf(">", i) + 1;
      continue;
    }
    if (html.startsWith("</div>", i)) {
      depth -= 1;
      i += 6;
      continue;
    }
    i += 1;
  }
  return html.slice(startIdx, i);
}

const get = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await get.json();
if (!get.ok) {
  console.error(doc);
  process.exit(1);
}

const flights =
  doc.fields?.page?.mapValue?.fields?.staticHtml?.mapValue?.fields?.flights
    ?.stringValue || "";
const cards = [
  ...flights.matchAll(/<article class="frame flight-card">[\s\S]*?<\/article>/gi),
].map((m) => m[0]);
const ret = cards.find((c) => /data-tag-key="Return"|>\s*Return\s*</i.test(c));
if (!ret) {
  console.log("no return card");
  process.exit(0);
}
const route = extractBalancedDiv(ret, ret.search(/<div class="flight-route[^"]*"/i));
const codes = [...(route || "").matchAll(/class="code"[^>]*>([^<]+)/gi)].map(
  (m) => m[1]
);
console.log("codes:", codes.join(" → "));
console.log("connect class:", /flight-route-connect/i.test(route || ""));
console.log(route);
