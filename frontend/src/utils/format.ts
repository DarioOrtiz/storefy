// src/utils/format.ts
export const formatGs = (value: number | string) => {
  if (!value) return '0 Gs';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return num.toLocaleString('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 });
};

// utils/format.ts
export const formatGsLive = (value: string) => {
  if (!value) return '';
  // Quita todo menos números y punto decimal
  const numericValue = value.replace(/[^0-9.]/g, '');
  if (!numericValue) return '';
  const [intPart, decPart] = numericValue.split('.');
  const intFormatted = Number(intPart).toLocaleString('es-PY');
  return decPart !== undefined ? `${intFormatted}.${decPart}` : intFormatted;
};