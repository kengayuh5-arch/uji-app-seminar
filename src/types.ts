export interface SummarizeHistory {
  id: string;
  date: string;
  title: string;
  rawInput: string;
  result: string;
}

export interface ReminderHistory {
  id: string;
  date: string;
  subject: string;
  taskName: string;
  deadline: string;
  link: string;
  notes: string;
  result: string; // contains raw back-end string with H-3, H-1, Hari-H blocks
}

export interface FAQHistory {
  id: string;
  date: string;
  question: string;
  reference: string;
  result: string;
}

export interface EmailHistory {
  id: string;
  date: string;
  purpose: string;
  studentName: string;
  nim: string;
  lecturerName: string;
  subject: string;
  hasAttachment: boolean;
  result: string;
}

export interface MaterialItem {
  id: string;
  dateAdded: string;
  mataKuliah: string;
  mingguKe: string;
  jenisMateri: string;
  namaMateri: string;
  linkAkses: string;
}

export type ActiveTab = 'summarize' | 'reminders' | 'faq' | 'email' | 'organize';
