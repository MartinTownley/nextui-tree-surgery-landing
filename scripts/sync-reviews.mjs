import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const reviewsPath = path.join(process.cwd(), "data", "reviews.json");

// 1. Read JSON from the macOS clipboard
let payload;
try {
  const rawClipboard = execSync("pbpaste", { encoding: "utf8" }).trim();
  payload = JSON.parse(rawClipboard);
} catch {
  console.error(
    "Clipboard does not contain valid JSON. Run your DevTools snippet and copy the result first.",
  );
  process.exit(1);
}

// Accept either { rating, totalCount, reviews: [...] } or a bare [...] array
const incomingReviews = Array.isArray(payload) ? payload : payload?.reviews;
if (!Array.isArray(incomingReviews)) {
  console.error(
    "Expected an array of reviews or an object with a `reviews` array.",
  );
  process.exit(1);
}

// 2. Load existing data/reviews.json
const current = JSON.parse(fs.readFileSync(reviewsPath, "utf8"));

// 3. Deduplicate by name + start of text (avoids collisions on first-name-only reviewers like "June")
const makeKey = (r) =>
  `${String(r.name || "")
    .trim()
    .toLowerCase()}::${String(r.text || "")
    .trim()
    .slice(0, 40)
    .toLowerCase()}`;

const seen = new Set(current.reviews.map(makeKey));
const added = [];

for (const item of incomingReviews) {
  if (!item?.name || !item?.text) continue;
  const key = makeKey(item);
  if (seen.has(key)) continue;

  seen.add(key);
  added.push({
    name: String(item.name).trim(),
    year: Number(item.year) || new Date().getFullYear(),
    rating: Number(item.rating) || 5,
    text: String(item.text).trim(),
  });
}

// 4. Merge and write back
const updated = {
  rating: typeof payload?.rating === "number" ? payload.rating : current.rating,
  totalCount:
    typeof payload?.totalCount === "number"
      ? payload.totalCount
      : current.totalCount,
  reviews: [...added, ...current.reviews],
};

fs.writeFileSync(reviewsPath, JSON.stringify(updated, null, 2) + "\n", "utf8");

console.log(
  `Added ${added.length} new review(s). Total saved: ${updated.reviews.length} (Google totalCount: ${updated.totalCount}, rating: ${updated.rating}).`,
);
