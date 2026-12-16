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

function childStopDivs(routeHtml) {
  // routeHtml includes outer <div class="flight-route...">...</div>
  const openEnd = routeHtml.indexOf(">");
  const inner = routeHtml.slice(openEnd + 1, routeHtml.lastIndexOf("</div>"));
  const stops = [];
  let i = 0;
  while (i < inner.length) {
    const nextDiv = inner.indexOf("<div", i);
    if (nextDiv < 0) break;
    const block = extractBalancedDiv(inner, nextDiv);
    if (!block) break;
    if (/class="code"/i.test(block)) stops.push(block.trim());
    i = nextDiv + block.length;
  }
  return stops;
}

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

  const routeStart = card.search(/<div class="flight-route[^"]*"/i);
  const routeHtml = extractBalancedDiv(card, routeStart);
  if (!routeHtml) {
    console.log("Return card: no route block");
    return card;
  }

  const stops = childStopDivs(routeHtml);
  console.log(
    "Return stops:",
    stops.map((s) => s.match(/class="code"[^>]*>([^<]+)/i)?.[1] || "?")
  );
  if (stops.length < 2) {
    console.log("Return card has fewer than 2 stops — skip");
    return card;
  }
  if (stops.length === 2 && !/flight-route-connect/i.test(routeHtml)) {
    console.log("Return already direct");
    return card;
  }

  const directRoute = `<div class="flight-route">
            ${stops[0]}
            <p class="arrow" aria-hidden="true">→</p>
            ${stops[stops.length - 1]}
          </div>`;

  changed = true;
  return card.replace(routeHtml, directRoute);
});

if (!changed) {
  console.log("nothing to change");
  process.exit(0);
}

const after = `\n        ${nextCards.join("\n\n        ")}\n      `;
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
console.log("stripped middle stop from Return flight", before.length, "->", after.length);
