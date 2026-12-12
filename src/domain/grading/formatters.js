export function formatGpa(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "–";
  }
  return value.toFixed(2);
}

export function formatNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "0";
  }
  return value.toString();
}
