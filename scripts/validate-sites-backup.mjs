// Read-only preflight for an authenticated legacy Sites GET /api/progress response.
// Never send this file or its input to CI, GitHub, or a remote service.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
function inspectBackup(value) {
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const keys = ["hanzi-garden-v1","hanzi-garden-progress-v2","hanzi-match-hsk-v1","hanzi-match-navigation-v1"];
  if (!record(value) || typeof value.owner !== "string" || !value.owner.trim() || value.owner === "guest") throw Error("Missing authenticated owner");
  if (!Number.isSafeInteger(value.revision) || value.revision < 1) throw Error("Missing positive saved revision");
  if (!record(value.data) || !record(value.receipts)) throw Error("Invalid data or receipts");
  if (Object.values(value.receipts).some(v => typeof v !== "string")) throw Error("Invalid receipt value");
  const present = keys.filter(k => Object.hasOwn(value.data,k));
  if (!present.length) throw Error("No recognized learning save keys; do not import");
  if (present.some(k => !record(value.data[k]) && !Array.isArray(value.data[k]))) throw Error("Invalid learning save value");
  return {revision:value.revision, recognizedKeyCount:present.length, extraKeyCount:Object.keys(value.data).length-present.length, receiptCount:Object.keys(value.receipts).length, hasResetEpoch:typeof value.receipts.reset==="string" && !!value.receipts.reset};
}

if (process.argv.length !== 3) {
  console.error("Usage: node scripts/validate-sites-backup.mjs /private/path/backup.json");
  process.exitCode = 2;
} else {
  try {
    const bytes = readFileSync(process.argv[2]);
    const report = inspectBackup(JSON.parse(bytes.toString("utf8")));
    console.log(JSON.stringify({ ...report, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") }, null, 2));
  } catch {
    // Avoid logging any private payload, path, identity, or JSON parsing excerpt.
    console.error("Backup preflight failed. Keep the original; verify authenticated export, revision, save keys and receipts.");
    process.exitCode = 1;
  }
}
