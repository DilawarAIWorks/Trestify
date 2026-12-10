import "server-only";
import { getGoogleAccessToken } from "@/lib/google/auth";
import { getGoogleSheetId, getGoogleSheetTab } from "@/lib/env";
import {
  sheetProductInputSchema,
  type SheetProductInput,
} from "@/lib/validation/schemas";
import { slugify } from "@/lib/slug";
import { THEME_IDS } from "@/types/theme";

export interface SheetRowInput {
  input: SheetProductInput;
  rowNumber: number;
}

export interface SheetRowError {
  rowNumber: number;
  message: string;
}

export interface SheetReadResult {
  rows: SheetRowInput[];
  errors: SheetRowError[];
  fetchedCount: number;
}

export class SheetFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SheetFormatError";
  }
}

// Stored in the same normalised form as `headerIndex` keys (lowercase, no
// punctuation or spaces) so aliases like "Product Name" match reliably.
const REQUIRED_HEADERS = [
  "productname",
  "imagefilename",
  "category",
  "affiliatelink",
  "description",
  "seotitle",
  "seodescription",
  "keywords",
  "published",
  "lastupdated",
];

const HEADER_ALIASES: Record<string, string[]> = {
  name: ["productname", "name", "producttitle", "title"],
  imageFilename: ["imagefilename", "image", "filename"],
  category: ["category"],
  affiliateUrl: ["affiliatelink", "affiliateurl", "amazonlink", "link"],
  description: ["description", "productdescription"],
  seoTitle: ["seotitle", "metatitle"],
  seoDescription: ["seodescription", "metadescription"],
  keywords: ["keywords", "keyword", "tags"],
  published: ["published", "publish"],
  lastUpdated: ["lastupdated", "updated", "lastmodified"],
  brand: ["brand"],
  subcategory: ["subcategory", "subcategoryname"],
  featured: ["featured"],
  additionalImages: ["additionalimages", "extraimages"],
  themeOverride: ["themeoverride", "theme"],
  keyFeatures: ["keyfeatures", "features"],
  pros: ["pros"],
  cons: ["cons"],
  slug: ["slug", "urlslug"],
};

function normaliseHeader(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function cellFrom(row: string[], headerIndex: Map<string, number>, key: string): string {
  const aliases = HEADER_ALIASES[key] ?? [];
  for (const alias of aliases) {
    const index = headerIndex.get(alias);
    if (index !== undefined) return (row[index] ?? "").trim();
  }
  return "";
}

function parseBoolean(value: string): boolean {
  return ["true", "yes", "y", "1", "x", "published"].includes(value.trim().toLowerCase());
}

function splitList(value: string, allowComma = false): string[] {
  if (!value) return [];
  const pattern = allowComma ? /[|;\n,]+/ : /[|;\n]+/;
  return value
    .split(pattern)
    .map((item) => item.replace(/^[-•*–—\s]+/, "").trim())
    .filter(Boolean);
}

function normaliseDate(value: string): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value.slice(0, 64) : parsed.toISOString();
}

export function parseSheetValues(values: string[][]): SheetReadResult {
  if (!values || values.length === 0) {
    throw new SheetFormatError("The Google Sheet tab is empty.");
  }

  const headerRow = values[0].map((header) => normaliseHeader(header));
  const headerIndex = new Map<string, number>();
  headerRow.forEach((header, index) => {
    if (header && !headerIndex.has(header)) headerIndex.set(header, index);
  });

  const missing = REQUIRED_HEADERS.filter((header) => !headerIndex.has(header));
  if (missing.length > 0) {
    throw new SheetFormatError(
      `Missing required column(s): ${missing.join(", ")}. Found headers: ${values[0].join(", ")}`,
    );
  }

  const rows: SheetRowInput[] = [];
  const errors: SheetRowError[] = [];
  let fetchedCount = 0;

  for (let index = 1; index < values.length; index += 1) {
    const row = values[index];
    if (!row || row.every((cell) => !String(cell ?? "").trim())) continue;
    fetchedCount += 1;
    const rowNumber = index + 1;

    const raw = {
      name: cellFrom(row, headerIndex, "name"),
      imageFilename: cellFrom(row, headerIndex, "imageFilename"),
      category: cellFrom(row, headerIndex, "category"),
      affiliateUrl: cellFrom(row, headerIndex, "affiliateUrl"),
      description: cellFrom(row, headerIndex, "description"),
      seoTitle: cellFrom(row, headerIndex, "seoTitle"),
      seoDescription: cellFrom(row, headerIndex, "seoDescription"),
      keywords: splitList(cellFrom(row, headerIndex, "keywords"), true),
      published: parseBoolean(cellFrom(row, headerIndex, "published")),
      lastUpdated: normaliseDate(cellFrom(row, headerIndex, "lastUpdated")),
      brand: cellFrom(row, headerIndex, "brand") || undefined,
      subcategory: cellFrom(row, headerIndex, "subcategory") || undefined,
      featured: parseBoolean(cellFrom(row, headerIndex, "featured")),
      additionalImages: splitList(cellFrom(row, headerIndex, "additionalImages")),
      themeOverride: (() => {
        const value = cellFrom(row, headerIndex, "themeOverride").toLowerCase();
        return (THEME_IDS as readonly string[]).includes(value)
          ? (value as (typeof THEME_IDS)[number])
          : undefined;
      })(),
      keyFeatures: splitList(cellFrom(row, headerIndex, "keyFeatures")),
      pros: splitList(cellFrom(row, headerIndex, "pros")),
      cons: splitList(cellFrom(row, headerIndex, "cons")),
      slug: cellFrom(row, headerIndex, "slug")
        ? slugify(cellFrom(row, headerIndex, "slug"))
        : undefined,
    };

    const parsed = sheetProductInputSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push({
        rowNumber,
        message: parsed.error.issues
          .map((issue) => `${issue.path.join(".") || "row"}: ${issue.message}`)
          .join("; "),
      });
      continue;
    }
    rows.push({ input: parsed.data, rowNumber });
  }

  return { rows, errors, fetchedCount };
}

export async function fetchSheetValues(): Promise<string[][]> {
  const sheetId = getGoogleSheetId();
  if (!sheetId) {
    throw new SheetFormatError(
      "GOOGLE_SHEET_ID is not configured. Add the spreadsheet id from its Google Sheets URL.",
    );
  }
  const tab = getGoogleSheetTab();
  const range = `${tab}!A:Z`;
  const token = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/spreadsheets.readonly",
  ]);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    sheetId,
  )}/values/${encodeURIComponent(range)}?majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new SheetFormatError(
      `Google Sheets read failed (${response.status}). Check the sheet id, tab name, and that the service account has Viewer access.${
        detail ? ` ${detail.slice(0, 240)}` : ""
      }`,
    );
  }
  const payload = (await response.json()) as { values?: string[][] };
  return payload.values ?? [];
}

export async function fetchSheetProducts(): Promise<SheetReadResult> {
  const values = await fetchSheetValues();
  return parseSheetValues(values);
}
