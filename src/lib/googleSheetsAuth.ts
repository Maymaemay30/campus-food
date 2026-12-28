import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

// Initialize Firebase App & Auth safely (singleton)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// IMPORTANT: Cache OAuth access token in memory ONLY — never in localStorage or sessionStorage.
let cachedAccessToken: string | null = null;
let cachedTokenExpiresAt = 0;

export class SheetsAuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = 'SheetsAuthError';
    this.status = status;
  }
}

export function getSheetsAccessToken(): string | null {
  if (!cachedAccessToken) return null;
  if (cachedTokenExpiresAt > 0 && Date.now() > cachedTokenExpiresAt) {
    cachedAccessToken = null;
    cachedTokenExpiresAt = 0;
    return null;
  }
  return cachedAccessToken;
}

export function clearCachedSheetsToken(): void {
  cachedAccessToken = null;
  cachedTokenExpiresAt = 0;
}

export function subscribeGoogleAuth(
  callback: (user: User | null, hasToken: boolean) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      clearCachedSheetsToken();
      callback(null, false);
      return;
    }
    callback(user, Boolean(getSheetsAccessToken()));
  });
}

export async function signInWithGoogleForSheets(): Promise<{
  user: User;
  accessToken: string;
}> {
  const provider = new GoogleAuthProvider();
  provider.addScope(SHEETS_SCOPE);
  provider.setCustomParameters({ prompt: 'consent select_account' });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const accessToken = credential?.accessToken ?? null;

  if (!accessToken) {
    throw new SheetsAuthError(
      'ไม่ได้รับสิทธิ์การเข้าถึง Google Sheets จากการเข้าสู่ระบบ กรุณาลองอีกครั้งและกดอนุญาตสิทธิ์',
      401
    );
  }

  cachedAccessToken = accessToken;
  // Google OAuth access tokens typically last ~1 hour; refresh prompt after 55 min.
  cachedTokenExpiresAt = Date.now() + 55 * 60 * 1000;

  return { user: result.user, accessToken };
}

export async function signOutGoogleSheets(): Promise<void> {
  clearCachedSheetsToken();
  await signOut(auth);
}

export function parseSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Accept full Google Sheets URL
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];

  // Accept raw spreadsheet ID
  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) return trimmed;

  return null;
}

export interface SheetMetadata {
  spreadsheetId: string;
  title: string;
  sheetTitles: string[];
  spreadsheetUrl: string;
}

async function handleSheetsResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    clearCachedSheetsToken();
    throw new SheetsAuthError(
      'เซสชันสิทธิ์ Google Sheets หมดอายุแล้ว กรุณากด "เชื่อมต่อ Google Sheets" อีกครั้ง',
      401
    );
  }
  if (!res.ok) {
    let message = `เกิดข้อผิดพลาดจาก Google Sheets API (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new SheetsAuthError(message, res.status);
  }
  return (await res.json()) as T;
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetMetadata> {
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await handleSheetsResponse<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(res);

  const sheetTitles = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title ?? 'Google Sheet',
    sheetTitles,
    spreadsheetUrl:
      data.spreadsheetUrl ?? `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
  };
}

export async function readSheetValues(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<string[][]> {
  const escapedTitle = sheetTitle.replace(/'/g, "''");
  const range = encodeURIComponent(`'${escapedTitle}'!A1:Z200`);
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await handleSheetsResponse<{ values?: string[][] }>(res);
  return data.values ?? [];
}

export async function createReportSpreadsheet(
  accessToken: string,
  title: string,
  tabTitles: string[]
): Promise<SheetMetadata> {
  const res = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: tabTitles.map((tabTitle) => ({
        properties: { title: tabTitle },
      })),
    }),
  });

  const data = await handleSheetsResponse<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(res);

  const sheetTitles = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title ?? title,
    sheetTitles,
    spreadsheetUrl:
      data.spreadsheetUrl ?? `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
  };
}

export async function clearAndWriteSheetTab(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  values: (string | number)[][]
): Promise<void> {
  const escapedTitle = sheetTitle.replace(/'/g, "''");

  // Clear previous contents first so stale rows don't remain
  const clearRange = encodeURIComponent(`'${escapedTitle}'!A1:Z500`);
  const clearRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${clearRange}:clear`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  await handleSheetsResponse(clearRes);

  // Write updated values
  const writeRange = encodeURIComponent(`'${escapedTitle}'!A1`);
  const writeRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );
  await handleSheetsResponse(writeRes);
}

export async function addSheetTabIfMissing(
  accessToken: string,
  spreadsheetId: string,
  existingTitles: string[],
  requiredTitles: string[]
): Promise<string[]> {
  const missing = requiredTitles.filter((t) => !existingTitles.includes(t));
  if (missing.length === 0) return existingTitles;

  const res = await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: missing.map((title) => ({
        addSheet: { properties: { title } },
      })),
    }),
  });
  await handleSheetsResponse(res);
  return [...existingTitles, ...missing];
}
