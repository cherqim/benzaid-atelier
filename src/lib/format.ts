const currencyFormatter = new Intl.NumberFormat("fr-MA", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number) {
  return `${currencyFormatter.format(value)} DHs`;
}

export function formatCompactCurrency(value: number) {
  if (value >= 1000) {
    return `${Math.round((value / 1000) * 10) / 10}K DHs`;
  }

  return formatCurrency(value);
}
