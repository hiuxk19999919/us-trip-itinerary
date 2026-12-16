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

const DIRECT_ROUTE = `<div class="flight-route">
            <div>
              <p class="code">DFW</p>
              <p class="city">Dallas</p>
              <p class="time-big">23:30 <span>CST · 1 Feb</span></p>
            </div>
            <p class="arrow" aria-hidden="true">→</p>
            <div>
              <p class="code">HKG</p>
              <p class="city">Hong Kong</p>
              <p class="time-big">06:15 <span>HKT · 3 Feb</span></p>
            </div>
          </div>`;

const DIRECT_FACTS = `<ul class="flight-facts">
            <li>Flight time <strong>16h 45m</strong></li>
            <li>21:00 check-in, then go Lounge</li>
          </ul>`;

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
  process.exit(1);
}

const before = flightsField.stringValue;
const cards = [
  ...before.matchAll(/<article class="frame flight-card">[\s\S]*?<\/article>/gi),
].map((m) => m[0]);

console.log("flight cards", cards.length);

let changed = false;
const nextCards = cards.map((card, i) => {
  if (!/data-tag-key="Return"|>\s*Return\s*</i.test(card)) return card;
  console.log("Return card index", i + 1);

  let next = card;

  // Flight number / title
  next = next.replace(
    /<p class="flight-no">[\s\S]*?<\/p>/i,
    `<p class="flight-no"><strong>Cathay Pacific CX891</strong> · Economy</p>`
  );

  // Route → direct DFW → HKG
  const routeStart = next.search(/<div class="flight-route[^"]*"/i);
  const routeHtml = extractBalancedDiv(next, routeStart);
  if (routeHtml) {
    const stops = childStopDivs(routeHtml);
    console.log(
      "stops before",
      stops.map((s) => s.match(/class="code"[^>]*>([^<]+)/i)?.[1] || "?")
    );
    next = next.replace(routeHtml, DIRECT_ROUTE);
  } else {
    console.log("no route block found");
  }

  // Facts → 2 lines only
  const facts = next.match(/<ul class="flight-facts">[\s\S]*?<\/ul>/i)?.[0];
  if (facts) {
    const items = [...facts.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/gi)].map(
      (m) => m[0].replace(/<[^>]+>/g, "").trim() || "(empty)"
    );
    console.log("facts before", items);
    next = next.replace(facts, DIRECT_FACTS);
  }

  if (next !== card) changed = true;
  return next;
});

if (!changed) {
  console.log("unchanged");
  process.exit(0);
}

const after = before.replace(
  /<article class="frame flight-card">[\s\S]*?<\/article>/gi,
  () => nextCards.shift()
);

const patch = await fetch(
  `${DOC}?key=${API_KEY}&updateMask.fieldPaths=page.staticHtml.flights`,
  {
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
  }
);
const result = await patch.json();
if (!patch.ok) {
  console.error(result);
  process.exit(1);
}
console.log("patched Return → direct CX891, 2 fact lines");
