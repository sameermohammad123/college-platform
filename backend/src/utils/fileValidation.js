import fs from "fs/promises";
import path from "path";

const signatures = [
  { extension: ".pdf", mime: "application/pdf", test: (b) => b.subarray(0, 5).toString() === "%PDF-" },
  { extension: ".png", mime: "image/png", test: (b) => b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  { extension: ".jpg", mime: "image/jpeg", test: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { extension: ".jpeg", mime: "image/jpeg", test: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { extension: ".webp", mime: "image/webp", test: (b) => b.length >= 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" }
];

export async function validateUploadedFile(req, res, next) {
  if (!req.file) return res.status(400).json({ message: "Choose a file" });
  try {
    const handle = await fs.open(req.file.path, "r");
    const header = Buffer.alloc(16);
    try { await handle.read(header, 0, header.length, 0); } finally { await handle.close(); }
    const detected = signatures.find((entry) => entry.test(header));
    const extension = path.extname(req.file.originalname).toLowerCase();
    if (!detected || detected.extension !== extension || detected.mime !== req.file.mimetype) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(415).json({ message: "File content does not match its file type. Upload a genuine PDF, JPG, PNG or WEBP file." });
    }
    req.verifiedUploadMime = detected.mime;
    next();
  } catch (error) {
    await fs.unlink(req.file.path).catch(() => {});
    next(error);
  }
}
