# Loan EMI Calculator

A small React and TypeScript calculator for estimating a loan's monthly EMI, total interest, and total repayment in Indian rupees.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To check the project:

```bash
npm test
npm run build
```

## How it works

The calculator uses the standard amortization formula, `EMI = P × r / (1 − (1 + r)^(-n))`, where `P` is the principal, `r` is the annual interest rate divided by 1200, and `n` is the tenure in months. A 0% rate is handled as `P / n`.

Inputs are checked before calculating: amount from ₹1 to ₹1,00,00,00,000, annual rate from 0% to 100%, and whole-year tenure from 1 to 40 years. The result updates as valid values change. Figures are estimates; lenders may use different rounding or repayment schedules.
