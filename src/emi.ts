export type LoanInputs = {
  amount: string
  annualRate: string
  tenureYears: string
}

export type LoanValues = {
  amount: number
  annualRate: number
  tenureYears: number
}

export type LoanField = keyof LoanInputs
export type LoanErrors = Partial<Record<LoanField, string>>

function parseDecimal(value: string): number | null {
  const trimmed = value.trim()
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) return null

  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

export function validateLoan(inputs: LoanInputs): { values?: LoanValues; errors: LoanErrors } {
  const amount = parseDecimal(inputs.amount)
  const annualRate = parseDecimal(inputs.annualRate)
  const tenureYears = parseDecimal(inputs.tenureYears)
  const errors: LoanErrors = {}

  if (amount === null || amount < 1 || amount > 1_000_000_000) {
    errors.amount = 'Enter an amount from ₹1 to ₹1,00,00,00,000.'
  }
  if (annualRate === null || annualRate < 0 || annualRate > 100) {
    errors.annualRate = 'Enter a rate from 0% to 100%.'
  }
  if (tenureYears === null || !Number.isInteger(tenureYears) || tenureYears < 1 || tenureYears > 40) {
    errors.tenureYears = 'Enter a whole number from 1 to 40 years.'
  }

  return Object.keys(errors).length === 0
    ? { values: { amount: amount!, annualRate: annualRate!, tenureYears: tenureYears! }, errors }
    : { errors }
}

export function calculateEmi({ amount, annualRate, tenureYears }: LoanValues) {
  const months = tenureYears * 12
  const monthlyRate = annualRate / 1200
  const monthlyEmi = monthlyRate === 0
    ? amount / months
    : amount * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months))

  return {
    monthlyEmi,
    totalInterest: Math.max(0, monthlyEmi * months - amount),
    totalPayment: monthlyEmi * months,
  }
}
