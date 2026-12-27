// One-off tool: removes the data of the former fund and credit card statement pages. Run by the owner, with their AWS login.
//   node scripts/delete-old-data.mjs                    only counts, changes nothing
//   node scripts/delete-old-data.mjs --backup <folder>  copies the PDFs and records to a folder, changes nothing
//   node scripts/delete-old-data.mjs --delete           deletes for good, after "SIL" has been typed
// The visitor statistics (STATS) are never touched. Never prints the OpenAI key.
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BatchWriteCommand, DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const REGION = "eu-north-1";
const TABLE = "emrecancioglu-personal-site-portfolio";
const BUCKET = "s3://emrecancioglu-personal-site-statements-761018862186";
const KEY_NAME = "/emrecancioglu-personal-site/openai-api-key";

/** Only these belong to the former pages; anything else in the table stays */
export const isOldRecord = (pk) => /^(FUND#.+|STATEMENT#.+|BUDGET|BANK_LIMIT|CATEGORY_OVERRIDE)$/.test(pk);

const aws = (...args) => execFileSync("aws", [...args, "--region", REGION], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

async function findRecords(db) {
  const records = [];
  let kept = 0;
  let start;
  do {
    const page = await db.send(new ScanCommand({ TableName: TABLE, ExclusiveStartKey: start }));
    for (const item of page.Items ?? []) {
      if (isOldRecord(item.pk)) records.push(item);
      else kept += 1;
    }
    start = page.LastEvaluatedKey;
  } while (start);
  return { records, kept };
}

function countFiles() {
  try {
    return aws("s3", "ls", BUCKET, "--recursive").split("\n").filter(Boolean).length;
  } catch (error) {
    if (error.status === 1 && !String(error.stderr).trim()) return 0; // `aws s3 ls` ends with 1 for an empty bucket
    throw error;
  }
}

function hasKey() {
  try {
    aws("ssm", "get-parameter", "--name", KEY_NAME, "--query", "Parameter.Name", "--output", "text");
    return true;
  } catch (error) {
    if (String(error.stderr).includes("ParameterNotFound")) return false;
    throw error;
  }
}

async function deleteRecords(db, records) {
  for (let i = 0; i < records.length; i += 25) {
    let requests = records.slice(i, i + 25).map(({ pk, sk }) => ({ DeleteRequest: { Key: { pk, sk } } }));
    while (requests.length > 0) {
      const answer = await db.send(new BatchWriteCommand({ RequestItems: { [TABLE]: requests } }));
      requests = answer.UnprocessedItems?.[TABLE] ?? [];
      if (requests.length > 0) await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

async function main([mode, folder]) {
  if (mode && !(mode === "--delete" || (mode === "--backup" && folder))) throw new Error("Bilinmeyen seçenek");
  const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }));
  const { records, kept } = await findRecords(db);
  const funds = records.filter(({ pk }) => pk.startsWith("FUND#")).length;
  const files = countFiles();
  const key = hasKey();
  console.log(`Ekstre PDF dosyası: ${files}`);
  console.log(`Ekstre kaydı (ekstre, harcama, bütçe, limit): ${records.length - funds}`);
  console.log(`Fon kaydı (fon, fiyat, işlem): ${funds}`);
  console.log(`AWS'deki OpenAI anahtarı: ${key ? "var" : "yok"}`);
  console.log(`Dokunulmayacak kayıt (site istatistikleri): ${kept}`);

  if (mode === "--backup") {
    const target = path.resolve(folder);
    mkdirSync(target, { recursive: true });
    chmodSync(target, 0o700);
    writeFileSync(path.join(target, "kayitlar.json"), JSON.stringify(records, null, 2), { mode: 0o600 });
    if (files > 0) aws("s3", "cp", BUCKET, path.join(target, "pdf"), "--recursive", "--only-show-errors");
    console.log(`\nYedek hazır: ${target}\nAWS'de hiçbir şey değişmedi.`);
  } else if (mode === "--delete") {
    const input = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await input.question("\nBu işlem geri alınamaz. Silmek için SIL yazıp Enter'a basın: ");
    input.close();
    if (answer.trim() !== "SIL") {
      console.log("Vazgeçildi, hiçbir şey silinmedi.");
      return;
    }
    if (files > 0) aws("s3", "rm", BUCKET, "--recursive", "--only-show-errors");
    await deleteRecords(db, records);
    if (key) aws("ssm", "delete-parameter", "--name", KEY_NAME);
    const left = await findRecords(db);
    console.log(`\nSilindi. Kalan PDF: ${countFiles()}, kalan ekstre ve fon kaydı: ${left.records.length}, anahtar: ${hasKey() ? "var" : "yok"}, dokunulmayan kayıt: ${left.kept}`);
  } else {
    console.log("\nYalnızca sayıldı, hiçbir şey değişmedi.");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`\nHata, işlem durdu: ${String(error.stderr || error.message).trim()}`);
    process.exitCode = 1;
  });
}
