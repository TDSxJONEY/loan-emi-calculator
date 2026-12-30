import { describe, expect, it } from 'vitest'
import { calculateEmi, validateLoan } from './emi'

describe('calculateEmi', () => {
  it('calculates the monthly installment and interest for a standard loan', () => {
    const result = calculateEmi({ amount: 500_000, annualRate: 8.5, tenureYears: 5 })

    expect(result.monthlyEmi).toBeCloseTo(10_258.27, 2)
    expect(result.totalInterest).toBeCloseTo(115_495.94, 2)
    expect(result.totalPayment).toBeCloseTo(result.monthlyEmi * 60, 8)
  })

  it('handles a zero interest loan without dividing by zero', () => {
    const result = calculateEmi({ amount: 120_000, annualRate: 0, tenureYears: 1 })

    expect(result.monthlyEmi).toBe(10_000)
    expect(result.totalInterest).toBe(0)
  })
})

describe('validateLoan', () => {
  const valid = { amount: '500000', annualRate: '8.5', tenureYears: '5' }

  it('accepts valid values, including a zero interest rate', () => {
    expect(validateLoan({ ...valid, annualRate: '0' }).values).toEqual({
      amount: 500_000,
      annualRate: 0,
      tenureYears: 5,
    })
  })

  it('rejects empty, invalid, out-of-range, and fractional tenure inputs', () => {
    expect(validateLoan({ amount: '', annualRate: '-2', tenureYears: '2.5' }).errors)
      .toEqual({
        amount: expect.any(String),
        annualRate: expect.any(String),
        tenureYears: expect.any(String),
      })
    expect(validateLoan({ ...valid, amount: '1e6' }).errors.amount).toBeDefined()
    expect(validateLoan({ ...valid, annualRate: '101' }).errors.annualRate).toBeDefined()
    expect(validateLoan({ ...valid, tenureYears: '41' }).errors.tenureYears).toBeDefined()
  })
})
