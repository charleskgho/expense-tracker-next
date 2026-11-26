const currency = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
})

export function formatAmount(amount: number): string {
  return currency.format(amount)
}