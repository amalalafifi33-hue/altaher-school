/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Excel & CSV helper for Al-Taher LMS.
 * Handles downloading student import templates, parsing uploaded data,
 * and exporting student, grade, and attendance reports.
 */

/**
 * Downloads a sample template with exactly 3 columns:
 * 1. رقم الهوية
 * 2. اسم الطالب
 * 3. رقم هاتف ولي الأمر
 */
export function downloadStudentTemplate(): void {
  const headers = ['رقم الهوية', 'اسم الطالب', 'رقم هاتف ولي الأمر'];
  const sampleRows = [
    ['0401234567', 'محمد عبد الله خليل', '0599123456'],
    ['0401234568', 'زينب محمود رضوان', '0599654321'],
    ['0401234569', 'خالد طارق السعيد', '0599887766'],
  ];

  const csvContent = '\uFEFF' + [
    headers.join(','),
    ...sampleRows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'نموذج_استيراد_الطلاب_مدرسة_الطاهر.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Parses raw text from a CSV or Excel copy-paste.
 * Preserves leading zeros in national_id by storing it as string.
 */
export function parseStudentCsv(rawText: string): {
  success: boolean;
  records: { national_id: string; full_name: string; parent_phone: string }[];
  errors: string[];
} {
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length === 0) {
    return { success: false, records: [], errors: ['الملف فارغ أو لا يحتوي على أسطر بيانات صالحة'] };
  }

  // Detect header row if present
  let startIndex = 0;
  const firstLine = lines[0];
  if (firstLine.includes('هوية') || firstLine.includes('طالب') || firstLine.includes('ID') || firstLine.includes('Name')) {
    startIndex = 1;
  }

  const records: { national_id: string; full_name: string; parent_phone: string }[] = [];
  const errors: string[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i];

    // Split by comma or tab or semicolon
    let parts: string[] = [];
    if (line.includes('\t')) {
      parts = line.split('\t');
    } else if (line.includes(',')) {
      // Split respecting possible quotes
      parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
    } else if (line.includes(';')) {
      parts = line.split(';');
    } else {
      parts = line.split(/\s{2,}/);
    }

    parts = parts.map(p => p.replace(/^["']|["']$/g, '').trim());

    if (parts.length < 3) {
      errors.push(`السطر ${lineNum}: لا يحتوي على 3 أعمدة كاملة (يوجد ${parts.length} حقول فقط)`);
      continue;
    }

    const national_id = String(parts[0]).trim();
    const full_name = String(parts[1]).trim();
    const parent_phone = String(parts[2]).trim();

    if (!national_id) {
      errors.push(`السطر ${lineNum}: رقم الهوية مفقود`);
      continue;
    }
    if (!full_name) {
      errors.push(`السطر ${lineNum}: اسم الطالب مفقود`);
      continue;
    }

    records.push({ national_id, full_name, parent_phone });
  }

  return {
    success: records.length > 0,
    records,
    errors,
  };
}

/**
 * Exports data table to CSV with UTF-8 BOM so Excel opens it with Arabic text without distortion.
 */
export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const csvContent = '\uFEFF' + [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
