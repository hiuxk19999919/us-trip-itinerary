const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027?key=${API_KEY}`;

const res = await fetch(DOC);
const data = await res.json();
if (!res.ok) {
  console.error(res.status, JSON.stringify(data, null, 2));
  process.exit(1);
}
const fields = data.fields || {};
const keys = Object.keys(fields);
console.log("doc fields:", keys.join(", ") || "(none)");
console.log("has page:", Boolean(fields.page));
if (fields.page) {
  const raw = JSON.stringify(fields.page);
  console.log("page size chars:", raw.length);
} else {
  console.log("page: missing — Edit/Save text edits are not in Firebase now");
}
console.log("has items:", Boolean(fields.items));
console.log("has checks:", Boolean(fields.checks));
console.log("has todoTabs:", Boolean(fields.todoTabs));
