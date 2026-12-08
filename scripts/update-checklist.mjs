const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const tabs = [
  {
    id: "prep",
    label: "Cabin 7kg",
    hint: "Personal item / underseat bag · keep under 7kg",
  },
  {
    id: "gip",
    label: "Checked bag",
    hint: "Hold luggage for cool Texas & Tennessee late January",
  },
  {
    id: "hand",
    label: "Carry-on",
    hint: "Cabin trolley · documents, devices, and a spare set",
  },
];

const items = [
  { id: "cab-passport", list: "prep", text: "Passport + ESTA / visa printout" },
  { id: "cab-wallet", list: "prep", text: "Wallet, cards, and a little USD cash" },
  { id: "cab-phone", list: "prep", text: "Phone, cable, and charged power bank" },
  { id: "cab-meds", list: "prep", text: "Day-of meds and a small first-aid pouch" },
  { id: "cab-eyes", list: "prep", text: "Glasses or contacts + solution" },
  { id: "cab-comfort", list: "prep", text: "Headphones, earplugs, and eye mask" },
  { id: "cab-layer", list: "prep", text: "Light layer or scarf for cold cabin air" },
  { id: "cab-liquids", list: "prep", text: "Clear bag · liquids 100 ml or under" },
  { id: "cab-weight", list: "prep", text: "Weigh bag — keep the personal item under 7kg" },
  { id: "gip-coat", list: "gip", text: "Winter coat suitable for ~0–10°C days" },
  { id: "gip-formal", list: "gip", text: "Conference outfit (jacket / dress pants or equivalent)" },
  { id: "gip-shirts", list: "gip", text: "2–3 shirts or blouses + tie or scarf if needed" },
  { id: "gip-daily", list: "gip", text: "Casual tops and bottoms for 5–6 days" },
  { id: "gip-knit", list: "gip", text: "Warm sweater or hoodie for evenings" },
  { id: "gip-shoes", list: "gip", text: "Dress shoes + comfortable walking shoes" },
  { id: "gip-socks", list: "gip", text: "Socks and underwear · trip length + 1–2 spares" },
  { id: "gip-sleep", list: "gip", text: "Sleepwear and compact slippers" },
  { id: "gip-toiletry", list: "gip", text: "Toiletries in sealed bags (brush, cleanser, moisturizer)" },
  { id: "gip-rain", list: "gip", text: "Compact umbrella or light rain shell" },
  { id: "gip-tote", list: "gip", text: "Foldable tote for museums and groceries" },
  { id: "hc-bookings", list: "hand", text: "Flight and all three hotel confirmation PDFs / printouts" },
  { id: "hc-laptop", list: "hand", text: "Laptop or tablet + charger and U.S. plug adapter" },
  { id: "hc-slides", list: "hand", text: "Talk slides offline and USB backup" },
  { id: "hc-spare", list: "hand", text: "One spare outfit + underwear (if checked bag is delayed)" },
  { id: "hc-notes", list: "hand", text: "Pen, small notebook, and business cards" },
  { id: "hc-conf", list: "hand", text: "Conference badge printout or QR if issued early" },
  { id: "hc-snack", list: "hand", text: "Light snacks and an empty bottle for after security" },
  { id: "hc-charger", list: "hand", text: "Multi-port charger / cable kit for hotel nights" },
];

function str(value) {
  return { stringValue: value };
}

const body = {
  fields: {
    todoTabs: {
      arrayValue: {
        values: tabs.map((tab) => ({
          mapValue: {
            fields: {
              id: str(tab.id),
              label: str(tab.label),
              hint: str(tab.hint),
            },
          },
        })),
      },
    },
    items: {
      arrayValue: {
        values: items.map((item) => ({
          mapValue: {
            fields: {
              id: str(item.id),
              list: str(item.list),
              text: str(item.text),
            },
          },
        })),
      },
    },
  },
};

const res = await fetch(
  `${DOC}?key=${API_KEY}&updateMask.fieldPaths=todoTabs&updateMask.fieldPaths=items`,
  {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }
);
const text = await res.text();
if (!res.ok) {
  console.error(res.status, text);
  process.exit(1);
}
console.log(`updated checklist: ${tabs.length} tabs, ${items.length} items (Before trip removed)`);
