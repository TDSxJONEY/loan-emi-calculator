import { useState } from 'react'
import { calculateEmi, validateLoan, type LoanField, type LoanInputs } from './emi'

const initialInputs: LoanInputs = {
  amount: '500000',
  annualRate: '8.5',
  tenureYears: '5',
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const fields: { name: LoanField; label: string; suffix: string; hint: string; inputMode: 'decimal' | 'numeric' }[] = [
  { name: 'amount', label: 'Loan amount', suffix: '₹', hint: 'From ₹1 to ₹1,00,00,00,000', inputMode: 'decimal' },
  { name: 'annualRate', label: 'Annual interest rate', suffix: '%', hint: 'From 0% to 100%', inputMode: 'decimal' },
  { name: 'tenureYears', label: 'Loan tenure', suffix: 'years', hint: 'Whole years, from 1 to 40', inputMode: 'numeric' },
]

export default function App() {
  const [inputs, setInputs] = useState<LoanInputs>(initialInputs)
  const [touched, setTouched] = useState<Partial<Record<LoanField, boolean>>>({})
  const { values, errors } = validateLoan(inputs)
  const result = values ? calculateEmi(values) : null
  const principalShare = result && values ? (values.amount / result.totalPayment) * 100 : 0

  function updateField(name: LoanField, value: string) {
    setInputs((current) => ({ ...current, [name]: value }))
    setTouched((current) => ({ ...current, [name]: true }))
  }

  function reset() {
    setInputs(initialInputs)
    setTouched({})
  }

  return (
    <main className="page-shell">
      <div className="calculator">
        <header className="page-header">
          <span className="eyebrow">LOAN PLANNING TOOL</span>
          <h1>Loan EMI Calculator</h1>
          <p>See what your loan could cost each month before you borrow.</p>
        </header>

        <div className="calculator-grid">
          <section className="panel form-panel" aria-labelledby="details-heading">
            <div className="section-heading">
              <div>
                <span className="section-number">01 / DETAILS</span>
                <h2 id="details-heading">Your loan details</h2>
              </div>
              <button className="reset-button" type="button" onClick={reset}>Reset</button>
            </div>

            <div className="field-list">
              {fields.map(({ name, label, suffix, hint, inputMode }) => {
                const error = touched[name] ? errors[name] : undefined

                return (
                  <div className="field" key={name}>
                    <label htmlFor={name}>{label}</label>
                    <div className={`input-wrap${error ? ' has-error' : ''}`}>
                      {name === 'amount' && <span className="input-prefix" aria-hidden="true">{suffix}</span>}
                      <input
                        id={name}
                        name={name}
                        type="text"
                        inputMode={inputMode}
                        autoComplete="off"
                        value={inputs[name]}
                        onChange={(event) => updateField(name, event.target.value)}
                        onBlur={() => setTouched((current) => ({ ...current, [name]: true }))}
                        aria-invalid={Boolean(error)}
                        aria-describedby={`${name}-${error ? 'error' : 'hint'}`}
                      />
                      {name !== 'amount' && <span className="input-suffix" aria-hidden="true">{suffix}</span>}
                    </div>
                    <p className={error ? 'field-error' : 'field-hint'} id={`${name}-${error ? 'error' : 'hint'}`}>
                      {error || hint}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="panel result-panel" aria-labelledby="result-heading">
            <span className="section-number">02 / ESTIMATE</span>
            <h2 id="result-heading">Your repayment estimate</h2>

            {result && values ? (
              <div className="result-content" aria-live="polite">
                <div className="emi-highlight">
                  <span>Monthly EMI</span>
                  <strong>{currency.format(result.monthlyEmi)}</strong>
                  <span>per month for {values.tenureYears} {values.tenureYears === 1 ? 'year' : 'years'}</span>
                </div>

                <div className="breakdown">
                  <div className="breakdown-row"><span>Principal amount</span><strong>{currency.format(values.amount)}</strong></div>
                  <div className="breakdown-row"><span>Total interest</span><strong>{currency.format(result.totalInterest)}</strong></div>
                  <div className="breakdown-row total-row"><span>Total payable</span><strong>{currency.format(result.totalPayment)}</strong></div>
                </div>

                <div className="split" aria-label={`Principal ${principalShare.toFixed(0)} percent, interest ${(100 - principalShare).toFixed(0)} percent`}>
                  <div className="split-principal" style={{ width: `${principalShare}%` }} />
                  <div className="split-interest" />
                </div>
                <div className="legend">
                  <span><i className="legend-dot principal-dot" />Principal</span>
                  <span><i className="legend-dot interest-dot" />Interest</span>
                </div>
              </div>
            ) : (
              <p className="empty-result" aria-live="polite">Enter valid loan details to see your estimate.</p>
            )}

            <p className="disclaimer">This is an estimate based on monthly compounding. Your lender’s final schedule may differ.</p>
          </section>
        </div>
      </div>
    </main>
  )
}
