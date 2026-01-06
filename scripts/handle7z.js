//@ts-check
import path from "node:path";
import "dotenv/config";
import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import JSZip from "jszip";

const { filename, angularOutDirectory, shouldNotIncludeAssets } = resolveInitialParameters();

await handleDelete();
await createZip();

// functions

async function createZip() {
  const zip = new JSZip();
  const sourceDir = path.join(angularOutDirectory, "client");
  const outputPath = path.join(angularOutDirectory, filename);

  console.log(`Zipping from: ${sourceDir}`);
  console.log(`Output to: ${outputPath}`);

  try {
    await addDirectoryToZip(zip, sourceDir, sourceDir, !shouldNotIncludeAssets);

    return new Promise((resolve, reject) => {
      zip
        .generateNodeStream({ type: "nodebuffer", streamFiles: true, compression: "DEFLATE" })
        .pipe(createWriteStream(outputPath))
        .on("finish", () => {
          console.log(`7z Compressing: ok ${filename}`);
          resolve(true);
        })
        .on("error", (err) => {
          console.error("Error writing zip:", err);
          reject(err);
        });
    });
  } catch (err) {
    console.error("Error creating zip:", err);
  }
}

/**
 * @param {JSZip} zip
 * @param {string} rootDir
 * @param {string} currentDir
 * @param {boolean} recursive
 */
async function addDirectoryToZip(zip, rootDir, currentDir, recursive) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relativePath = path.relative(rootDir, fullPath);

    if (entry.isDirectory()) {
      if (recursive) {
        await addDirectoryToZip(zip, rootDir, fullPath, recursive);
      }
    } else {
      const content = await fs.readFile(fullPath);
      zip.file(relativePath, /** @type {any} */ (content));
    }
  }
}

async function deleteOldZip() {
  try {
    await fs.rm(path.join(angularOutDirectory, filename), { force: true });
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * @returns {boolean}
 */
function resolveAssets() {
  return process.argv.some((arg) => arg === "--partial" || arg === "-p");
}

async function handleDelete() {
  const result = await deleteOldZip();
  console.log("Delete:", result ? "success" : "failure");
}

function resolveInitialParameters() {
  const shouldNotIncludeAssets = resolveAssets();
  const filename = resolveFilename(shouldNotIncludeAssets);
  // In the original, process.cwd() is likely the 'scripts' folder because it's run via `cd ./scripts/ && ...`
  // so .. is root, and then dist.
  const angularOutDirectory = path.join(process.cwd(), "..", "dist");

  return { filename, angularOutDirectory, shouldNotIncludeAssets };
}

/**
 * @param {boolean} shouldNotIncludeAssets
 * @returns {'client-noassets.zip' | 'client-withassets.zip'}
 */
function resolveFilename(shouldNotIncludeAssets) {
  if (shouldNotIncludeAssets) {
    return "client-noassets.zip";
  }
  return "client-withassets.zip";
}
