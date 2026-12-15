export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function formatNowTimestamp(): string {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return `Today · ${time}`;
}

export interface GradeResult {
  total: number;
  letter: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';
  gradePoints: number;
  passed: boolean;
}

export function computeGrade(internalMarks: number, externalMarks: number): GradeResult {
  const total = Math.min(100, Math.max(0, internalMarks + externalMarks));
  const passed = internalMarks >= 16 && externalMarks >= 24 && total >= 40;
  if (!passed) return { total, letter: 'F', gradePoints: 0, passed: false };
  if (total >= 90) return { total, letter: 'O', gradePoints: 10, passed: true };
  if (total >= 80) return { total, letter: 'A+', gradePoints: 9, passed: true };
  if (total >= 70) return { total, letter: 'A', gradePoints: 8, passed: true };
  if (total >= 60) return { total, letter: 'B+', gradePoints: 7, passed: true };
  if (total >= 50) return { total, letter: 'B', gradePoints: 6, passed: true };
  return { total, letter: 'C', gradePoints: 5, passed: true };
}

export function exportCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
