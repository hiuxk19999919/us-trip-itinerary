import fs from "fs";
import path from "path";

const PROJECT = "us-trip-94f15";
const API_KEY = "AIzaSyBgiAikL-EEn4sud2jwpkfVxwixEdKXURc";
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/trips/us-trip-2027`;

const backupPath =
  process.argv[2] ||
  path.resolve("C:/Users/user/Downloads/us-trip-backup-2026-12-09.json");

const backup = JSON.parse(fs.readFileSync(backupPath, "utf8"));
if (!backup?.page) {
  console.error("Backup missing page payload:", backupPath);
  process.exit(1);
}

function cleanHtml(html) {
  if (typeof html !== "string" || !html) return html;
  let out = html;
  // Drop tone-edit controls captured while editing
  out = out.replace(/<button\b[^>]*class="[^"]*tag-tone-edit[^"]*"[\s\S]*?<\/button>/gi, "");
  // Unwrap tag-chip-wrap spans
  out = out.replace(/<span class="tag-chip-wrap">([\s\S]*?)<\/span>/gi, "$1");
  // Strip edit-mode attributes/classes
  out = out.replace(/\scontenteditable="[^"]*"/gi, "");
  out = out.replace(/\sspellcheck="[^"]*"/gi, "");
  out = out.replace(/\sclass="([^"]*)"/gi, (_, cls) => {
    const next = cls
      .split(/\s+/)
      .filter((c) => c && c !== "is-editable")
      .join(" ");
    return next ? ` class="${next}"` : "";
  });
  out = out.replace(/\s{2,}/g, " ");
  return out;
}

function cleanPage(page) {
  const next = structuredClone(page);
  if (next.staticHtml && typeof next.staticHtml === "object") {
    for (const [key, value] of Object.entries(next.staticHtml)) {
      next.staticHtml[key] = cleanHtml(value);
    }
  }
  return next;
}

function toFirestoreValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    return { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof value === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(value)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

const page = cleanPage(backup.page);
const items = Array.isArray(page.todos) ? page.todos : [];
const todoTabs = Array.isArray(page.todoTabs) ? page.todoTabs : [];
const checks =
  backup.checks && typeof backup.checks === "object" ? backup.checks : {};

const body = {
  fields: {
    page: toFirestoreValue(page),
    items: toFirestoreValue(items),
    todoTabs: toFirestoreValue(todoTabs),
    checks: toFirestoreValue(checks),
  },
};

const res = await fetch(
  `${DOC}?key=${API_KEY}&updateMask.fieldPaths=page&updateMask.fieldPaths=items&updateMask.fieldPaths=todoTabs&updateMask.fieldPaths=checks`,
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

fs.mkdirSync("backups", { recursive: true });
const copyName = `backups/restored-from-downloads-${new Date()
  .toISOString()
  .slice(0, 10)}.json`;
fs.copyFileSync(backupPath, copyName);

console.log("restored backup from", backupPath);
console.log("items", items.length, "todoTabs", todoTabs.length, "checks", Object.keys(checks).length);
console.log("copied to", copyName);
