import {
  ActivityLog,
  Book,
  BookRequest,
  BookReservation,
  Loan,
  Member,
  ThemeId,
} from '../types/index.ts';
import { INITIAL_USERS, THEMES_LIST } from './initialData.ts';

export interface PustakaBackupPayload {
  revision: string;
  themeId: ThemeId;
  books: Book[];
  members: Member[];
  loans: Loan[];
  bookRequests: BookRequest[];
  reservations: BookReservation[];
  activityLogs: ActivityLog[];
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateInitialDataTs(payload: {
  themeId: ThemeId;
  books: Book[];
  members: Member[];
  loans: Loan[];
  bookRequests: BookRequest[];
  reservations: BookReservation[];
  activityLogs: ActivityLog[];
}): string {
  const revision = `published-${Date.now()}`;
  return `import {
  Book,
  Member,
  Loan,
  User,
  ThemeConfig,
  ThemeId,
  BookRequest,
  BookReservation,
  ActivityLog,
} from '../types/index.ts';

export const INITIAL_DATA_REVISION = ${JSON.stringify(revision)};
export const DEFAULT_THEME_ID: ThemeId = ${JSON.stringify(payload.themeId)};

export const INITIAL_BOOKS: Book[] = ${JSON.stringify(payload.books, null, 2)};

export const INITIAL_MEMBERS: Member[] = ${JSON.stringify(payload.members, null, 2)};

export const INITIAL_LOANS: Loan[] = ${JSON.stringify(payload.loans, null, 2)};

export const INITIAL_USERS: User[] = ${JSON.stringify(INITIAL_USERS, null, 2)};

export const INITIAL_BOOK_REQUESTS: BookRequest[] = ${JSON.stringify(payload.bookRequests, null, 2)};

export const INITIAL_RESERVATIONS: BookReservation[] = ${JSON.stringify(payload.reservations, null, 2)};

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = ${JSON.stringify(payload.activityLogs, null, 2)};

export const THEMES_LIST: ThemeConfig[] = ${JSON.stringify(THEMES_LIST, null, 2)};
`;
}

export function downloadInitialDataTs(payload: {
  themeId: ThemeId;
  books: Book[];
  members: Member[];
  loans: Loan[];
  bookRequests: BookRequest[];
  reservations: BookReservation[];
  activityLogs: ActivityLog[];
}) {
  const tsContent = generateInitialDataTs(payload);
  triggerDownload('initialData.ts', tsContent, 'text/typescript;charset=utf-8');
}

export function downloadBackupJson(payload: {
  themeId: ThemeId;
  books: Book[];
  members: Member[];
  loans: Loan[];
  bookRequests: BookRequest[];
  reservations: BookReservation[];
  activityLogs: ActivityLog[];
}) {
  const data: PustakaBackupPayload = {
    revision: `backup-${Date.now()}`,
    ...payload,
  };
  triggerDownload('pustaka-backup.json', JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
}
