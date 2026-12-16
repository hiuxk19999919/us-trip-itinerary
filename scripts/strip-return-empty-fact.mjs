const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const get = await fetch(`${DOC}?key=${API_KEY}`);
const doc = await get.json();
if (!get.ok) {
  console.error(doc);
  process.exit(1);
}

const flightsField =
  doc.fields?.page?.mapValue?.fields?.staticHtml?.mapValue?.fields?.flights;
if (!flightsField?.stringValue) {
  console.log("no page.staticHtml.flights");
  process.exit(0);
}

const before = flightsField.stringValue;
const cards = [
  ...before.matchAll(/<article class="frame flight-card">[\s\S]*?<\/article>/gi),
].map((m) => m[0]);

let changed = false;
const nextCards = cards.map((card) => {
  if (!/data-tag-key="Return"|>\s*Return\s*</i.test(card)) return card;

  const factsMatch = card.match(/<ul class="flight-facts">[\s\S]*?<\/ul>/i);
  if (!factsMatch) {
    console.log("Return card: no flight-facts");
    return card;
  }
  const facts = factsMatch[0];
  const items = [...facts.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/gi)].map((m) => m[0]);
  console.log(
    "Return facts before:",
    items.map((li) => li.replace(/<[^>]+>/g, "").trim() || "(empty)")
  );

  const kept = items.filter((li) => li.replace(/<[^>]+>/g, "").trim());
  if (kept.length === items.length) {
    console.log("No empty fact lines to remove");
    return card;
  }

  const nextFacts = `<ul class="flight-facts">\n${kept
    .map((li) => `            ${li}`)
    .join("\n")}\n          </ul>`;
  changed = true;
  console.log(
    "Return facts after:",
    kept.map((li) => li.replace(/<[^>]+>/g, "").trim())
  );
  return card.replace(facts, nextFacts);
});

if (!changed) {
  console.log("unchanged");
  process.exit(0);
}

const after = before.replace(
  /<article class="frame flight-card">[\s\S]*?<\/article>/gi,
  () => nextCards.shift()
);

const patch = await fetch(`${DOC}?key=${API_KEY}&updateMask.fieldPaths=page.staticHtml.flights`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    fields: {
      page: {
        mapValue: {
          fields: {
            staticHtml: {
              mapValue: {
                fields: {
                  flights: { stringValue: after },
                },
              },
            },
          },
        },
      },
    },
  }),
});
const result = await patch.json();
if (!patch.ok) {
  console.error(result);
  process.exit(1);
}
console.log("patched Return flight-facts");
