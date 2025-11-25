//@ts-check
import "dotenv/config";
import path from "node:path";
// import { exec } from 'node:child_process';
import fs from "node:fs";
import request from "request";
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
  process.env.GUY_SERVER_PASSWORD ||
  process.env.GUY_SERVER_INDEX_PASS ||
  process.env.PASS ||
  "LDWO0WOd9uAgsZ6CIz4uJXV1z3v5dfbiO3f2Nan9QWJGG4n7Hmu1";

if (!postRequestPassword) {
  clearIntervalAndCleanOutput();
  throw new Error("No password detected in environment variables");
}

const options = {
  method: "POST",
  url: "https://webclient.mobilityltd.net:3000/mobil/get-test-version?pass=" + postRequestPassword,
  headers: {},
  formData: {
    "": {
      value: fs.createReadStream(file),
      options: {
        filename: file,
        contentType: null,
      },
    },
  },
  rejectUnauthorized: false,
};
request(options, function (error, response) {
  clearIntervalAndCleanOutput();
  if (error) {
    log(error);
    throw new Error(error.name);
  }
  if (response.statusCode === 400) {
    log("something failed", response.body);
    process.exit(1);
  }
  log(
    `Upload and overwrite took ${Intl.NumberFormat("he-il", { maximumFractionDigits: 2 }).format(
      (performance.now() - start) / 1000
    )} seconds.`
  );
  log(`Updated test app successfully!`);
  process.exit(0);
});

function clearIntervalAndCleanOutput() {
  clearInterval(i);
  process.stdout.clearLine(0);
  process.stdout.cursorTo(0);
}
