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
  if ("arrayValue" in value) {
    return (value.arrayValue.values || []).map(fromFs);
  }
  if ("mapValue" in value) {
    const out = {};
    for (const [k, v] of Object.entries(value.mapValue.fields || {})) {
      out[k] = fromFs(v);
    }
    return out;
  }
  return value;
}

const res = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await res.json();
if (!res.ok) {
  console.error(doc);
  process.exit(1);
}

const page = fromFs(doc.fields?.page);
const flights = page?.staticHtml?.flights || "";
console.log("firebase places", (page?.places || []).length);
console.log("firebase days", (page?.days || []).length);
console.log("firebase todos", (page?.todos || []).length);
console.log(
  "firebase return flight",
  /CX891/.test(flights) ? "CX891" : /AA127/.test(flights) ? "AA127" : "unknown"
);
console.log(
  "firebase return facts empty li",
  /<li>\s*<\/li>|<li><br\s*\/?><\/li>/i.test(
    (flights.match(/data-tag-key="Return"[\s\S]*?<\/article>/) || [""])[0]
  )
);
