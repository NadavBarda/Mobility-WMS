//@ts-check
import "dotenv/config";
import path from "node:path";
// import { exec } from 'node:child_process';
import fs, { openAsBlob } from "node:fs";
const start = performance.now();
// console.log('cwd', process.cwd());
const file = path.join(process.cwd(), "dist", process.argv[2] || "client-withassets.zip");

const log = (...args) =>
  console.log(
    `${Intl.DateTimeFormat(new Intl.NumberFormat().resolvedOptions().locale, {
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date())} -`,
    ...args
  );
log(`uploading file: ${process.argv[2] || "client-withassets.zip"}`);

process.stdout.write("Uploading new test version to test.mobilityltd.net..");

const i = setInterval(() => {
  process.stdout.write(".");
}, 1500);

const postRequestPassword =
  process.env.GUY_SERVER_PASSWORD || process.env.GUY_SERVER_INDEX_PASS || process.env.PASS;

if (!postRequestPassword) {
  clearIntervalAndCleanOutput();
  throw new Error("No password detected in environment variables");
}

const formData = new FormData();
// Allow self-signed certificates (equivalent to rejectUnauthorized: false)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

try {
  const fileBlob = await openAsBlob(file);
  // Original code used empty string likely as the field name, and passed the full file path as filename.
  // We'll preserve the empty string key and try to assume the server handles the filename correctly.
  // Using path.basename(file) is safer for filename semantic, but if original sent full path,
  // we can stick to what it might expect or just send the basename which is standard.
  // The original 'filename' option in 'request' module sets the filename parameter in Content-Disposition.
  // Typically servers only care about the basename.
  formData.append("", fileBlob, path.basename(file));

  const response = await fetch(
    "https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=" + postRequestPassword,
    {
      method: "POST",
      body: formData,
    }
  );

  clearIntervalAndCleanOutput();

  if (!response.ok) {
    const text = await response.text();
    log("something failed", text);
    process.exit(1);
  }

  log(
    `Upload and overwrite took ${Intl.NumberFormat("he-il", { maximumFractionDigits: 2 }).format(
      (performance.now() - start) / 1000
    )} seconds.`
  );
  log(`Updated test app successfully!`);
  process.exit(0);
} catch (error) {
  clearIntervalAndCleanOutput();
  log(error);
  // Reset the env var if we were continuing, but we are exiting.
  throw new Error(error.name || error.message);
}

function clearIntervalAndCleanOutput() {
  clearInterval(i);
  if (process.stdout.isTTY) {
    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
  } else {
    process.stdout.write("\n");
  }
}
