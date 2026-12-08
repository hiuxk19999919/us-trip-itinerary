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
const flightsField =
  page?.mapValue?.fields?.staticHtml?.mapValue?.fields?.flights;
if (!flightsField?.stringValue) {
  console.log("no page.staticHtml.flights — nothing to strip");
  process.exit(0);
}

const before = flightsField.stringValue;
const after = before.replace(/<div class="link-row">[\s\S]*?<\/div>/g, "");
page.mapValue.fields.staticHtml.mapValue.fields.flights = {
  stringValue: after,
};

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
console.log(
  "stripped flight map links from Firebase page",
  before.length,
  "->",
  after.length
);
