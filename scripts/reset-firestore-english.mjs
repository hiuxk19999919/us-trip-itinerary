/** One-shot: wipe Chinese page snapshot and seed English checklist items. */
const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC =
  `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const items = [
  { id: "visa", list: "prep", text: "Confirm U.S. visa / ESTA and passport validity" },
  { id: "flight-intl", list: "prep", text: "Confirm CX876 / AA127→CX381 booking and check-in times" },
  { id: "flight-dom", list: "prep", text: "Confirm AA3278 / AA2776 booking and seats" },
  { id: "hotels", list: "prep", text: "Confirm all three hotel bookings (Fort Worth / Knoxville / Dallas)" },
  { id: "conference", list: "prep", text: "Download SEC/AAS official program; confirm presentation slot" },
  { id: "slides", list: "prep", text: "Finish talk slides and offline backup" },
  { id: "pack", list: "prep", text: "Pack using GIP / Hand carry lists" },
  { id: "museum", list: "prep", text: "Check Dallas / Fort Worth museum hours and tickets" },
  { id: "gip-suit", list: "gip", text: "Formal wear / suit jacket and dress pants" },
  { id: "gip-shirts", list: "gip", text: "Shirts / blouse (2–3) + tie / scarf" },
  { id: "gip-daily", list: "gip", text: "Casual tops, pants / skirts (enough for the trip)" },
  { id: "gip-warm", list: "gip", text: "Warm sweater / hoodie + winter coat" },
  { id: "gip-shoes", list: "gip", text: "Dress shoes + comfortable walking shoes" },
  { id: "gip-socks", list: "gip", text: "Socks, underwear (trip length + 1–2 spare sets)" },
  { id: "gip-sleep", list: "gip", text: "Sleepwear, slippers" },
  { id: "gip-toiletry", list: "gip", text: "Toiletries (toothbrush, cleanser, moisturizer; seal liquids)" },
  { id: "gip-rain", list: "gip", text: "Umbrella / light rain jacket" },
  { id: "gip-bag", list: "gip", text: "Spare foldable bag / tote" },
  { id: "gip-laundry", list: "gip", text: "Travel laundry soap / sheets (optional)" },
  { id: "hc-passport", list: "hand", text: "Passport + visa / ESTA confirmation printout" },
  { id: "hc-bookings", list: "hand", text: "Flight confirmations, all three hotel confirmations" },
  { id: "hc-wallet", list: "hand", text: "Wallet, cards, some USD cash" },
  { id: "hc-phone", list: "hand", text: "Phone + charger, power bank" },
  { id: "hc-laptop", list: "hand", text: "Laptop / tablet + charger, U.S. plug adapter" },
  { id: "hc-slides", list: "hand", text: "Talk slides offline / USB backup" },
  { id: "hc-comfort", list: "hand", text: "Headphones, neck pillow, eye mask / earplugs" },
  { id: "hc-meds", list: "hand", text: "Regular meds, masks, personal first-aid" },
  { id: "hc-liquids", list: "hand", text: "100 ml liquids / cosmetics (clear bag)" },
  { id: "hc-spare", list: "hand", text: "One spare outfit + underwear (if checked bag delayed)" },
  { id: "hc-eyes", list: "hand", text: "Glasses / contacts + solution" },
  { id: "hc-notes", list: "hand", text: "Pen, small notebook, business cards / conference materials (if any)" },
];

function str(value) {
  return { stringValue: value };
}

function itemValue(item) {
  return {
    mapValue: {
      fields: {
        id: str(item.id),
        list: str(item.list),
        text: str(item.text),
      },
    },
  };
}

const body = {
  fields: {
    items: {
      arrayValue: {
        values: items.map(itemValue),
      },
    },
  },
};

const url =
  `${DOC}?key=${API_KEY}` +
  `&updateMask.fieldPaths=items` +
  `&updateMask.fieldPaths=page`;

const res = await fetch(url, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error("Firestore update failed", res.status, text);
  process.exit(1);
}
console.log("OK: cleared page, wrote", items.length, "English checklist items");
