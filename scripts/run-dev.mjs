import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const VALID_MODES = new Set(["local", "production"]);

const mode = process.argv[2];

if (!VALID_MODES.has(mode)) {
  console.error(
    'Invalid SofyCart development mode. Use "local" or "production".'
  );
  process.exit(1);
}

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const projectRoot = path.resolve(currentDirectory, "..");

const configuration =
  mode === "local"
    ? {
        label: "LOCAL DEVELOPMENT",
        envFile: ".env.local",
        expectedDatabase: "my_store",
        allowedHosts: new Set([
          "localhost",
          "127.0.0.1",
        ]),
      }
    : {
        label: "PRODUCTION TESTING",
        envFile: ".env.sofycart-production.local",
        expectedDatabase: "sofycart_production",
        allowedHosts: new Set([
          "mysql-23142f26-sofycart-dev-2026.a.aivencloud.com",
        ]),
      };

const envPath = path.join(
  projectRoot,
  configuration.envFile
);

function readEnvValue(filePath, key) {
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Required environment file does not exist: ${path.basename(
        filePath
      )}`
    );
  }

  const contents = fs
    .readFileSync(filePath, "utf8")
    .replace(/^\uFEFF/, "");

  const line = contents
    .split(/\r?\n/)
    .find((entry) => {
      const trimmed = entry.trim();

      return (
        trimmed &&
        !trimmed.startsWith("#") &&
        trimmed.startsWith(`${key}=`)
      );
    });

  if (!line) {
    throw new Error(
      `${key} was not found in ${path.basename(filePath)}`
    );
  }

  let value = line
    .trim()
    .slice(key.length + 1)
    .trim();

  const hasDoubleQuotes =
    value.startsWith('"') &&
    value.endsWith('"');

  const hasSingleQuotes =
    value.startsWith("'") &&
    value.endsWith("'");

  if (hasDoubleQuotes || hasSingleQuotes) {
    value = value.slice(1, -1);
  }

  return value;
}

let databaseUrl;

try {
  databaseUrl = readEnvValue(
    envPath,
    "DATABASE_URL"
  );
} catch (error) {
  console.error(
    `\nSofyCart refused to start.\n${error.message}\n`
  );
  process.exit(1);
}

let parsedUrl;

try {
  parsedUrl = new URL(databaseUrl);
} catch {
  console.error(
    `\nSofyCart refused to start.\nDATABASE_URL in ${configuration.envFile} is invalid.\n`
  );
  process.exit(1);
}

const databaseHost = parsedUrl.hostname;

const databaseName = decodeURIComponent(
  parsedUrl.pathname.replace(/^\/+/, "")
);

if (
  !configuration.allowedHosts.has(databaseHost)
) {
  console.error(
    [
      "",
      "SofyCart refused to start.",
      `Mode: ${configuration.label}`,
      `Unexpected database host: ${databaseHost}`,
      `Expected database: ${configuration.expectedDatabase}`,
      "",
    ].join("\n")
  );

  process.exit(1);
}

if (
  databaseName !== configuration.expectedDatabase
) {
  console.error(
    [
      "",
      "SofyCart refused to start.",
      `Mode: ${configuration.label}`,
      `Unexpected database: ${databaseName}`,
      `Expected database: ${configuration.expectedDatabase}`,
      "",
    ].join("\n")
  );

  process.exit(1);
}

if (mode === "production") {
  if (parsedUrl.port !== "20823") {
    console.error(
      "\nSofyCart refused to start. Unexpected Aiven port.\n"
    );
    process.exit(1);
  }

  const sslMode =
    parsedUrl.searchParams.get("ssl-mode");

  if (
    sslMode?.toUpperCase() !== "REQUIRED"
  ) {
    console.error(
      '\nSofyCart refused to start. Production DATABASE_URL must contain "ssl-mode=REQUIRED".\n'
    );
    process.exit(1);
  }
}

console.log("");
console.log("======================================");
console.log(`SOFYCART MODE: ${configuration.label}`);
console.log(`Database host: ${databaseHost}`);
console.log(`Database name: ${databaseName}`);
console.log("======================================");
console.log("");

const nextBinary = path.join(
  projectRoot,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next"
);

if (!fs.existsSync(nextBinary)) {
  console.error(
    "\nNext.js was not found in node_modules. Run npm install first.\n"
  );
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [nextBinary, "dev"],
  {
    cwd: projectRoot,
    stdio: "inherit",

    env: {
      ...process.env,

      // Deliberately override any old DATABASE_URL
      // inherited from the PowerShell session.
      DATABASE_URL: databaseUrl,

      SOFYCART_RUNTIME_MODE: mode,
    },
  }
);

child.on("error", (error) => {
  console.error(
    "Failed to start SofyCart:",
    error
  );

  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});