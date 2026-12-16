import fs from "fs";

const path = process.argv[2];
const b = JSON.parse(fs.readFileSync(path, "utf8"));
const flights = b.page?.staticHtml?.flights || "";
const stays = b.page?.staticHtml?.stays || "";
const ret = flights.match(/data-tag-key="Return"[\s\S]*?<\/article>/)?.[0] || "";

console.log("file", path);
console.log("exportedAt", b.exportedAt);
console.log("places", (b.page?.places || []).length);
console.log("days", (b.page?.days || []).length);
console.log("todos", (b.page?.todos || []).length);
console.log("todoTabs", (b.page?.todoTabs || []).map((t) => t.label || t.id));
console.log("stay h3", stays.match(/<h3>[^<]+/g));
console.log(
  "return flight no",
  ret.match(/flight-no[\s\S]*?<\/p>/)?.[0]?.replace(/<[^>]+>/g, " ").trim()
);
console.log(
  "return facts",
  [...ret.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, "").trim() || "(empty)"
  )
);
