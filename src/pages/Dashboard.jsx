import { useRef, useState } from "react";
import { MetricCard, Field, Select, SectionTable, AccountSummary } from "../components/ui";
import { Camera } from "lucide-react";
import { ArrowLeft } from "lucide-react";


export default function Dashboard({ model, onOpenHistory }) {
  const fileInputRef = useRef(null);
  const [captureState, setCaptureState] = useState("idle");

  const handleCapture = async () => {
    if (model.isReviewing) return;
    setCaptureState("saving");
    try {
      await model.captureBudget();
      setCaptureState("saved");
      window.setTimeout(() => setCaptureState("idle"), 1800);
    } catch (error) {
      model.setAuthError(error.message);
      setCaptureState("idle");
    }
  };

  const handleExport = () => {
    const payload = model.exportBudgetData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `budget-elite-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const ok = model.importBudgetData(parsed);
      if (!ok) {
        alert("That file does not look like a valid Budget Elite backup.");
      }
    } catch {
      alert("That file could not be read. Please choose a valid JSON backup.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="grid gap-8">
      {model.isReviewing && (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border-indigo-400/30 bg-indigo-500/10 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-indigo-200">Reviewing a saved capture</div>
            <div className="text-xs text-indigo-200/60">Your current Dashboard has been kept intact and will return when you leave review mode. Changes made during review will not be saved.</div>
          </div>
          <button type="button" onClick={() => { model.exitReview(); onOpenHistory(); }} className="btn-glow flex items-center gap-2 rounded-lg border border-indigo-300/30 bg-indigo-400/10 px-3 py-2 text-xs font-semibold text-indigo-200">
            <ArrowLeft size={14} /> Back to history
          </button>
        </div>
      )}

      {/* Inputs + income summary — side by side */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_1fr]">
        {/* Inputs */}
        <div className="glass rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50">Income Inputs</h2>
            <span className="text-[10px] uppercase tracking-widest text-white/30">Per pay period</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Hours worked" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.hoursWorked} onChange={model.setHoursWorked} step="0.5" />
            <Field label="Hourly rate" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.hourlyRate} onChange={model.setHourlyRate} />
            <Field label="Non-taxable income" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.nonTaxableIncome} onChange={model.setNonTaxableIncome} />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">Paycheck deductions</div>
            <div className="mb-3 text-xs leading-relaxed text-white/40">
              Amounts taken out before this pay reaches your bank account.
              {model.studentLoanIncludedInPayg && " HELP withholding already includes the student loan amount."}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Student loan" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.studentLoanRepayment} onChange={model.setStudentLoanRepayment} />
              <Field label="Salary sacrifice" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.salarySacrifice} onChange={model.setSalarySacrifice} />
              <Field label="Other deductions" labelClassName="sm:min-h-[2.25rem]" gapClassName="gap-0" value={model.otherDeductions} onChange={model.setOtherDeductions} />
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
              The tax-free threshold should usually be claimed from only one payer. Claiming it on every job can leave you under-withheld at tax time.
            </div>
          )}
          <div className="grid items-stretch gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-white/50">Leftover destination</span>
              <select
                className="input-dark"
                value={model.leftoverDestination}
                onChange={(e) => model.setLeftoverDestination(e.target.value)}
              >
                <option value="None">None</option>
                {model.leftoverAccountOptions.map((account) => (
                  <option key={account} value={account}>{account}</option>
                ))}
              </select>
            </label>

            <label className="flex h-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-white/50">Freeloader feature</div>
                <div className="text-xs text-white/40">Include supported bills</div>
              </div>
              <button
                type="button"
                onClick={() => model.setFreeloaderEnabled(!model.freeloaderEnabled)}
                className="freeloader-toggle"
                style={{
                  background: model.freeloaderEnabled ? "rgba(16, 185, 129, 0.9)" : "rgba(255,255,255,0.08)",
                }}
                aria-label="Toggle freeloader feature"
              >
                <span
                  className="freeloader-toggle-knob"
                  style={{
                    transform: model.freeloaderEnabled ? "translateX(18px)" : "translateX(2px)",
                  }}
                />
              </button>
            </label>
          </div>

          <div className="flex flex-wrap items-stretch gap-2">
            <button
              type="button"
              onClick={handleCapture}
              disabled={captureState === "saving" || model.isReviewing}
              className="btn-glow flex flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-3 text-sm font-semibold text-emerald-300 disabled:opacity-50"
            >
              <Camera size={16} />
              {model.isReviewing ? "Unavailable during review" : captureState === "saving" ? "Saving capture..." : captureState === "saved" ? "Captured" : "Capture this period"}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="btn-glow h-full rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300"
              >
                Export
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-glow h-full rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300"
              >
                Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Income summary grid */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 fade-up">Income Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="Gross income" value={model.grossIncome} hint="Hours × rate + non-taxable" color="indigo" delay="fade-up-1" className="p-8" />
            <MetricCard label="PAYG withheld" value={model.payg} hint={model.taxProfile} color="orange" delay="fade-up-2" className="p-8" />
            <MetricCard label="Other deductions" value={model.payrollDeductions} hint="Student loan, salary sacrifice and other" color="rose" delay="fade-up-3" className="p-8" />
            <MetricCard label="Net pay" value={model.netPay} hint="Take-home after PAYG and deductions" color="green" delay="fade-up-4" className="p-8" />
          </div>

          <div className="glass rounded-2xl p-4 fade-up fade-up-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="text-xs font-semibold uppercase tracking-widest text-white/50">Paycheck flow</div>
              <div className="mono text-xs text-emerald-300">{model.netPay > 0 ? `${((model.netPay / (model.grossIncome || 1)) * 100).toFixed(0)}% available` : "0% available"}</div>
            </div>
            <div className="flex h-3 overflow-hidden rounded-lg gap-0.5 bg-white/5">
              <div className="bg-indigo-400" style={{ width: `${Math.min(100, (model.netPay / (model.grossIncome || 1)) * 100)}%` }} title="Available net pay" />
              <div className="bg-orange-400" style={{ width: `${Math.min(100, (model.payg / (model.grossIncome || 1)) * 100)}%` }} title="PAYG withheld" />
              <div className="bg-rose-400" style={{ width: `${Math.min(100, (model.payrollDeductions / (model.grossIncome || 1)) * 100)}%` }} title="Other deductions" />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-widest text-white/40">
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-indigo-400" />Available</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-orange-400" />PAYG</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-400" />Deductions</span>
            </div>
          </div>

          {/* 50/30/20 visual split */}
          <div className="glass rounded-2xl p-4 pb-5 fade-up fade-up-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-2">50 / 30 / 20 Split</div>
            <div className="flex rounded-lg overflow-hidden h-3 gap-0.5">
              <div className="bg-emerald-500 transition-all duration-700" style={{ width: "50%" }} title="Needs 50%" />
              <div className="bg-indigo-500 transition-all duration-700" style={{ width: "30%" }} title="Wants 30%" />
              <div className="bg-orange-500 transition-all duration-700" style={{ width: "20%" }} title="Savings 20%" />
            </div>
            <div className="flex justify-between mt-2 text-xs">
              <span className="text-emerald-500">Needs 50%</span>
              <span className="text-indigo-400">Wants 30%</span>
              <span className="text-orange-400">Savings 20%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budgets remaining — 3 col */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4 fade-up">Budget Allocations</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Needs budget"   value={model.needsBudget}   hint="50% of net pay" color="green" delay="fade-up-1" />
          <MetricCard label="Wants budget"   value={model.wantsBudget}   hint="30% of net pay" color="indigo" delay="fade-up-2" />
          <MetricCard label="Savings budget" value={model.savingsBudget} hint="20% of net pay" color="orange" delay="fade-up-3" />
        </div>
      </div>

      {/* Remaining — 3 col */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4 fade-up">Remaining After Expenses</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Needs remaining"   value={model.needsRemaining}   color="green"  delay="fade-up-1" />
          <MetricCard label="Wants remaining"   value={model.wantsRemaining}   color="indigo" delay="fade-up-2" />
          <MetricCard label="Savings remaining" value={model.savingsRemaining} color="orange" delay="fade-up-3" />
        </div>
      </div>

      {/* Freed capital — 2 col */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4 fade-up">Freed Capital</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricCard
            label={model.leftoverDestination === "None" ? "Remainder unallocated" : `Remainder to ${model.leftoverDestination}`}
            value={model.remainderToInvestments}
            hint="Total freed remaining after expenses"
            color="green"
            delay="fade-up-1"
          />
          {model.freeloaderEnabled && (
            <MetricCard
              label="Freeloader money"
              value={model.freeloaderMoney}
              hint="Sum of freeloader-tagged items"
              color="indigo"
              delay="fade-up-2"
            />
          )}
        </div>
      </div>

      {/* Section tables */}
      <div className="grid gap-6">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 fade-up">Budget Breakdown</h2>
        {model.budgetSections.map((section) => (
          <SectionTable
            key={section.title}
            section={section}
            onUpdateItem={model.updateItem}
            onRemoveItem={model.removeItem}
            onAddItem={model.addItem}
            freeloaderEnabled={model.freeloaderEnabled}
          />
        ))}
        <button
          type="button"
          onClick={handleCapture}
          disabled={captureState === "saving" || model.isReviewing}
          className="btn-glow flex items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-300 disabled:opacity-50"
        >
          <Camera size={16} />
          {model.isReviewing ? "Unavailable during review" : "Capture this period"}
        </button>
      </div>

      {/* Account summary */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4 fade-up">Account Summary</h2>
        <AccountSummary accountTotals={model.accountTotals} leftoverDestination={model.leftoverDestination} />
      </div>
    </div>
  );
}