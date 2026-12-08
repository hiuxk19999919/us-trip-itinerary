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
  },
};

const res = await fetch(`${DOC}?key=${API_KEY}&updateMask.fieldPaths=todoTabs`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const text = await res.text();
if (!res.ok) {
  console.error(res.status, text);
  process.exit(1);
}
console.log("updated todoTabs to Cabin 7kg / Checked bag / Carry-on");
