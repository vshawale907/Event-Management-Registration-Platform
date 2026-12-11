const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

const stringifyCellValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? '')).join('; ');
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
};

const formatCsvCell = (value) => {
  let str = stringifyCellValue(value);

  // Guard against spreadsheet formula injection
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
};

const buildCsv = (headers, rows) => {
  const headerLine = headers.map(formatCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(formatCsvCell).join(','));
  return [headerLine, ...dataLines].join('\r\n');
};

module.exports = {
  formatCsvCell,
  buildCsv,
};
