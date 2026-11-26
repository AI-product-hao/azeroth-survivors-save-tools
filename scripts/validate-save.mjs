#!/usr/bin/env node
/**
 * Zero-dependency CLI validator and backup creator for AzerothSurvivors.sav files.
 * Hosted web companion: https://wowbrowsergame.co/download
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const MAX_BYTES = 5 * 1024 * 1024;

function printUsage() {
  console.error("Usage: node scripts/validate-save.mjs <path-to-sav> [--backup]");
}

function detectPayload(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 8) {
    return { ok: false, format: "Empty or truncated file (fewer than 8 characters)" };
  }
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      JSON.parse(trimmed);
      return { ok: true, format: "Valid JSON Account Payload (Unsealed / Structured)" };
    } catch {
      return { ok: false, format: "Malformed JSON-like text" };
    }
  }
  if (/^[\x20-\x7E\r\n\t]+$/.test(trimmed)) {
    return { ok: true, format: "Sealed Azeroth Survivors Account String (Printable ASCII)" };
  }
  return {
    ok: false,
    format: "Binary / Non-ASCII payload (Check if this is a .rar archive instead of .sav)",
  };
}

function redactPreview(raw) {
  const trimmed = raw.trim();
  if (trimmed.length <= 96) return trimmed;
  return `${trimmed.slice(0, 48)} ... ${trimmed.slice(-32)}`;
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("") + "-" + [
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

function main() {
  const args = process.argv.slice(2);
  const backupFlag = args.includes("--backup");
  const fileArg = args.find((arg) => !arg.startsWith("-"));

  if (!fileArg) {
    printUsage();
    process.exit(1);
  }

  const targetPath = path.resolve(fileArg);
  if (!fs.existsSync(targetPath)) {
    console.error(`Error: File not found: ${targetPath}`);
    process.exit(1);
  }

  const stat = fs.statSync(targetPath);
  if (!stat.isFile()) {
    console.error(`Error: Not a regular file: ${targetPath}`);
    process.exit(1);
  }
  if (stat.size > MAX_BYTES) {
    console.error("Error: File exceeds 5 MB limit (make sure you selected .sav, not the 720 MB .rar archive).");
    process.exit(1);
  }

  const buf = fs.readFileSync(targetPath);
  const raw = buf.toString("utf8");
  const result = detectPayload(raw);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const lines = raw.split(/\r?\n/).length;

  console.log(`File:    ${targetPath}`);
  console.log(`Status:  ${result.ok ? "VALID" : "INVALID"}`);
  console.log(`Format:  ${result.format}`);
  console.log(`Size:    ${buf.byteLength} bytes (${raw.length} chars, ${lines} line${lines === 1 ? "" : "s"})`);
  console.log(`SHA-256: ${sha256}`);
  console.log(`Preview: ${redactPreview(raw)}`);

  if (!result.ok) {
    process.exit(1);
  }

  if (backupFlag) {
    const outName = `AzerothSurvivors-backup-${formatTimestamp()}.sav`;
    const outPath = path.join(path.dirname(targetPath), outName);
    fs.writeFileSync(outPath, buf);
    console.log(`Backup:  ${outPath}`);
  }
}

main();
