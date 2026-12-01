import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { validateUploadedFile } from "./fileValidation.js";

async function runValidator({ bytes, originalname, mimetype }) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "jits-upload-test-"));
  const filePath = bytes ? path.join(directory, originalname) : null;
  if (filePath) await fs.writeFile(filePath, bytes);
  let status = 200;
  let body = null;
  let nextError = null;
  let nextCalled = false;
  const req = bytes ? { file: { path: filePath, originalname, mimetype } } : {};
  const res = { status(code) { status = code; return this; }, json(value) { body = value; return this; } };
  await validateUploadedFile(req, res, (error) => { nextCalled = true; nextError = error || null; });
  const exists = filePath ? await fs.access(filePath).then(() => true).catch(() => false) : false;
  await fs.rm(directory, { recursive: true, force: true });
  return { status, body, nextCalled, nextError, exists, req };
}

test("accepts genuine supported file signatures", async (t) => {
  const samples = [
    { extension: "notice.pdf", mime: "application/pdf", bytes: Buffer.from("%PDF-1.7 sample") },
    { extension: "photo.png", mime: "image/png", bytes: Buffer.from([137,80,78,71,13,10,26,10,0]) },
    { extension: "photo.jpg", mime: "image/jpeg", bytes: Buffer.from([0xff,0xd8,0xff,0xe0]) },
    { extension: "photo.webp", mime: "image/webp", bytes: Buffer.from("RIFFxxxxWEBPdata") }
  ];
  for (const sample of samples) await t.test(sample.extension, async () => {
    const result = await runValidator({ bytes: sample.bytes, originalname: sample.extension, mimetype: sample.mime });
    assert.equal(result.nextCalled, true);
    assert.equal(result.nextError, null);
    assert.equal(result.req.verifiedUploadMime, sample.mime);
    assert.equal(result.status, 200);
    assert.equal(result.exists, true);
  });
});

test("rejects and removes a file whose extension and MIME lie about its content", async () => {
  const result = await runValidator({ bytes: Buffer.from("not a real image"), originalname: "fake.png", mimetype: "image/png" });
  assert.equal(result.status, 415);
  assert.equal(result.body.message.includes("does not match"), true);
  assert.equal(result.exists, false);
  assert.equal(result.nextCalled, false);
});

test("returns a clear error when no file was uploaded", async () => {
  const result = await runValidator({});
  assert.equal(result.status, 400);
  assert.equal(result.body.message, "Choose a file");
});
