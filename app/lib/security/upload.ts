const PDF_MAGIC_BYTES = "%PDF";
const MAX_PDF_BYTES = 20 * 1024 * 1024;

function isSafePdfName(fileName: string): boolean {
  if (!fileName || !/^[a-zA-Z0-9._-]+\.pdf$/i.test(fileName)) {
    return false;
  }

  const normalized = fileName.replace(/\s+/g, "-").toLowerCase();
  return !normalized.includes("..") && !normalized.includes("/") && !normalized.includes("\\");
}

function hasPdfStructure(bytes: Uint8Array): boolean {
  if (bytes.length === 0) {
    return false;
  }

  const header = Array.from(bytes.slice(0, 5), byte => String.fromCharCode(byte)).join("");
  if (!header.startsWith(PDF_MAGIC_BYTES)) {
    return false;
  }

  const rawText = Array.from(bytes, byte => String.fromCharCode(byte)).join("");
  const lowered = rawText.toLowerCase();

  return lowered.includes("%%eof") && (
    lowered.includes("/catalog") ||
    lowered.includes("/root") ||
    lowered.includes("/trailer") ||
    lowered.includes("/obj")
  );
}

export async function validatePdfFile(file: File): Promise<{ valid: true } | { valid: false; error: string }> {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  const fileName = file.name ?? "";
  const normalizedName = fileName.replace(/\s+/g, "-").toLowerCase();

  if (fileName.includes("/") || fileName.includes("\\") || fileName.includes("..")) {
    return { valid: false, error: "Only PDF files are supported." };
  }

  if (!normalizedName.endsWith(".pdf")) {
    return { valid: false, error: "Only PDF files are supported." };
  }

  if (!isSafePdfName(fileName)) {
    return { valid: false, error: "Invalid file name." };
  }

  if (file.size === 0) {
    return { valid: false, error: "The PDF is empty." };
  }

  if (file.size > MAX_PDF_BYTES) {
    return { valid: false, error: "The PDF is larger than 20MB." };
  }

  if (file.type && file.type !== "application/pdf") {
    return { valid: false, error: "File type is not a valid PDF." };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (!hasPdfStructure(bytes)) {
      return { valid: false, error: "The file is not a valid PDF." };
    }
  } catch {
    return { valid: false, error: "The PDF could not be read." };
  }

  return { valid: true };
}

export function isSafeUpload(file: File): { valid: true } | { valid: false; error: string } {
  const allowedTypes = new Set(["application/pdf"]);
  const maxBytes = MAX_PDF_BYTES;

  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  const fileName = file.name ?? "";
  const normalizedName = fileName.replace(/\s+/g, "-").toLowerCase();

  if (fileName.includes("/") || fileName.includes("\\") || fileName.includes("..")) {
    return { valid: false, error: "Only PDF files are supported." };
  }

  if (!normalizedName.endsWith(".pdf")) {
    return { valid: false, error: "Only PDF files are supported." };
  }

  if (!isSafePdfName(fileName)) {
    return { valid: false, error: "Invalid file name." };
  }

  if (!allowedTypes.has(file.type)) {
    return { valid: false, error: "File type is not a valid PDF." };
  }

  if (file.size === 0) {
    return { valid: false, error: "The PDF is empty." };
  }

  if (file.size > maxBytes) {
    return { valid: false, error: "The PDF is larger than 20MB." };
  }

  return { valid: true };
}
