const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

function fromFs(value) {
  if (!value || typeof value !== "object") return value;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(fromFs);
  if ("mapValue" in value) {
    const out = {};
    for (const [k, v] of Object.entries(value.mapValue.fields || {})) out[k] = fromFs(v);
    return out;
  }
  return value;
}

const res = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await res.json();
const page = fromFs(doc.fields?.page);
const days = page?.days || [];
for (const day of days) {
  for (const item of day.items || []) {
    if (/CX891|AA127|PVG|Fly home|return/i.test(`${item.title} ${item.note}`)) {
      console.log(day.id, item.title, "|", item.note);
    }
  }
}

const flights = page?.staticHtml?.flights || "";
const ret = flights.match(/data-tag-key="Return"[\s\S]*?<\/article>/)?.[0] || "";
console.log(
  "route codes",
  [...ret.matchAll(/class="code"[^>]*>([^<]+)/gi)].map((m) => m[1])
);
console.log(
  "facts",
  [...ret.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(
    (m) => m[1].replace(/<[^>]+>/g, "").trim() || "(empty)"
  )
);
