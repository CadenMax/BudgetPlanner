import { taxYears } from "../data/taxTables";
import { formatMoney } from "../utils/format";
import { Field, Select } from "../components/ui";

export default function TaxCalculator({ model }) {
  const effectiveRate = model.taxableIncome > 0 ? (model.payg / model.taxableIncome) * 100 : 0;
  const takeHomeRate = model.grossIncome > 0 ? (model.netPay / model.grossIncome) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">

      {/* Left — inputs */}
      <div className="flex flex-col gap-5 lg:contents">
        <div className="glass rounded-2xl p-6 flex flex-col gap-5 fade-up lg:col-start-1 lg:row-start-1 lg:row-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest ">Your Details</h2>
          <Field label="Hours worked / period" value={model.hoursWorked} onChange={model.setHoursWorked} step="0.5" />
          <Field label="Hourly rate"  value={model.hourlyRate}  onChange={model.setHourlyRate} />
          <Field label="Non-taxable income" value={model.nonTaxableIncome} onChange={model.setNonTaxableIncome} />
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">Paycheck deductions</div>
            {model.studentLoanIncludedInPayg && <div className="mb-3 text-xs leading-relaxed text-amber-200/70">The selected HELP table already includes student loan withholding, so the separate student loan amount is not added again.</div>}
            <div className="grid gap-4">
              <Field label="Student loan repayment (HELP/HECS)" value={model.studentLoanRepayment} onChange={model.setStudentLoanRepayment} />
              <Field label="Salary sacrifice / extra super" value={model.salarySacrifice} onChange={model.setSalarySacrifice} />
              <Field label="Other payroll deductions" value={model.otherDeductions} onChange={model.setOtherDeductions} />
            </div>
          </div>
          <Select
            label="Employment tax situation"
            value={model.taxSituation}
            onChange={model.setTaxSituation}
            options={model.taxSituationOptions}
          />
          {model.taxSituation === "allJobsClaim" && (
            <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs leading-relaxed text-amber-200/70">
              Claiming the tax-free threshold from every payer can result in too little tax being withheld.
            </div>
          )}
          <Select
            label="Financial year"
            value={model.taxYear}
            onChange={model.setTaxYear}
            options={taxYears}
          />
          <Select
            label="Tax profile"
            value={model.taxProfile}
            onChange={model.setTaxProfile}
            options={model.taxProfiles}
          />
        </div>

        {/* Dark result panel */}
        <div className="tax-result-panel rounded-2xl overflow-hidden fade-up fade-up-1 lg:col-start-2 lg:row-start-1 lg:h-full" style={{
          background: "linear-gradient(135deg, #0d1117 0%, #111827 100%)",
          border: "1px solid rgba(110,231,183,0.15)",
          boxShadow: "0 0 40px rgba(110,231,183,0.05)"
        }}>
          <div className="px-6 pt-6 pb-4 border-b border-white/5">
            <div className="text-xs uppercase tracking-widest text-white-500 mb-1">Gross</div>
            <div className="mono text-4xl font-bold text-white-">{formatMoney(model.grossIncome)}</div>
          </div>
          <div className="grid grid-cols-2 divide-x divide-white/5">
            <div className="px-6 py-4">
              <div className="text-xs uppercase tracking-widest text-white-500 mb-1">PAYG Withheld</div>
              <div className="mono text-2xl font-bold text-orange-400">{formatMoney(model.payg)}</div>
              <div className="mono text-xs text-white-400/60 mt-0.5">{effectiveRate.toFixed(1)}% effective</div>
            </div>
            <div className="px-6 py-4 col-span-2 border-t border-white/5">
              <div className="text-xs uppercase tracking-widest text-white-500 mb-1">Other deductions</div>
              <div className="mono text-xl font-bold text-rose-400">{formatMoney(model.payrollDeductions)}</div>
            </div>
            <div className="px-6 py-4">
              <div className="text-xs uppercase tracking-widest text-white-500 mb-1">Net Pay</div>
              <div className="mono text-2xl font-bold text-emerald-400">{formatMoney(model.netPay)}</div>
              <div className="mono text-xs text-white-400/60 mt-0.5">{takeHomeRate.toFixed(1)}% take-home</div>
            </div>
          </div>
          {/* Take-home bar */}
          <div className="px-6 pb-5">
            <div className="h-2 rounded-full bg-white/5 overflow-hidden mt-2">
              <div
                className="h-2 rounded-full transition-all duration-700"
                style={{
                  width: `${takeHomeRate}%`,
                  background: "linear-gradient(90deg, #6ee7b7, #34d399)",
                  boxShadow: "0 0 8px rgba(110,231,183,0.5)"
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-white-600 mt-1.5">
              <span>Tax</span>
              <span>Take-home {takeHomeRate.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lower summaries */}
      <div className="flex flex-col gap-5 lg:contents">
      
        {/* Annualised */}
        <div className="glass rounded-2xl p-6 fade-up fade-up-4 lg:col-start-2 lg:row-start-2 lg:h-full">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white-500 mb-4">Annualised Estimates</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Gross",  value: model.grossIncome * 52, color: "text-indigo-400" },
              { label: "PAYG",   value: model.payg * 52,        color: "text-orange-400" },
              { label: "Net",    value: model.netPay * 52,      color: "text-emerald-400"},
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-3 text-center" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="text-xs text-white-600 uppercase tracking-widest">{label}</div>
                <div className={`mono text-sm font-bold mt-1 ${color}`}>
                  {new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(value)}
                </div>
                <div className="text-xs text-white-700 mt-0.5">/ yr</div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly breakdown */}
        <div className="glass rounded-2xl p-6 fade-up fade-up-5 lg:col-start-2 lg:row-start-3 lg:h-full">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white-500 mb-4">Per Period Breakdown</h2>
          <div className="flex flex-col gap-2">
            {[
              { period: "Weekly",     factor: 1    },
              { period: "Fortnightly",factor: 2    },
              { period: "Monthly",    factor: 52/12},
              { period: "Annually",   factor: 52   },
            ].map(({ period, factor }) => (
              <div key={period} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-white-500">{period}</span>
                <div className="flex gap-6 text-right">
                  <div>
                    <div className="text-xs text-white-700">Gross</div>
                    <div className="mono text-sm text-white-300">{formatMoney(model.grossIncome * factor)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white-700">Net</div>
                    <div className="mono text-sm text-emerald-400">{formatMoney(model.netPay * factor)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
