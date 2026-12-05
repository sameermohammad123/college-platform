import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { validateUploadedFile } from "./fileValidation.js";

async function runValidation({ bytes, originalname, mimetype }) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "jits-upload-test-"));
  const filePath = path.join(directory, originalname);
  await fs.writeFile(filePath, bytes);
  const req = { file: { path: filePath, originalname, mimetype } };
  let statusCode = 200;
  let responseBody;
  let nextError;
  const res = {
    status(code) { statusCode = code; return this; },
    json(body) { responseBody = body; return this; }
  };
  await validateUploadedFile(req, res, (error) => { nextError = error || null; });
  const exists = await fs.access(filePath).then(() => true, () => false);
  await fs.rm(directory, { recursive: true, force: true });
  return { statusCode, responseBody, nextError, exists, req };
}

test("accepts a genuine PDF whose extension and MIME type match its signature", async () => {
  const result = await runValidation({
    bytes: Buffer.from("%PDF-1.7\nJITS upload test"),
    originalname: "notice.pdf",
    mimetype: "application/pdf"
  });
  assert.equal(result.statusCode, 200);
  assert.equal(result.nextError, null);
  assert.equal(result.req.verifiedUploadMime, "application/pdf");
  assert.equal(result.exists, true);
});

test("rejects a renamed text file and removes it from uploads", async () => {
  const result = await runValidation({
    bytes: Buffer.from("This is not a PDF"),
    originalname: "fake-notice.pdf",
    mimetype: "application/pdf"
  });
  assert.equal(result.statusCode, 415);
  assert.match(result.responseBody.message, /does not match/i);
  assert.equal(result.exists, false);
});

test("rejects a genuine PDF uploaded with an image extension", async () => {
  const result = await runValidation({
    bytes: Buffer.from("%PDF-1.7\nJITS upload test"),
    originalname: "fake-image.png",
    mimetype: "image/png"
  });
  assert.equal(result.statusCode, 415);
  assert.equal(result.exists, false);
});

test("rejects files whose browser-provided MIME type conflicts with their signature", async () => {
  const result = await runValidation({
    bytes: Buffer.from("%PDF-1.7\nJITS upload test"),
    originalname: "notice.pdf",
    mimetype: "text/plain"
  });
  assert.equal(result.statusCode, 415);
  assert.equal(result.exists, false);
});

test("returns a clear 400 response when no file was supplied", async () => {
  let statusCode = 200;
  let responseBody;
  const res = {
    status(code) { statusCode = code; return this; },
    json(body) { responseBody = body; return this; }
  };
  await validateUploadedFile({ file: null }, res, () => {
    assert.fail("next must not be called when no file is supplied");
  });
  assert.equal(statusCode, 400);
  assert.equal(responseBody.message, "Choose a file");
});
