import { useMemo, useState, useEffect, useRef } from "react";
import { taxTables, defaultTaxYear } from "../data/taxTables";
import { budgetDefs } from "../data/budgetDefs";
import { sum } from "../utils/format";

function lookupWithholding(income, table) {
  const taxable = Math.trunc(Number(income) || 0);
  if (taxable <= 0) return 0;

  let row = table[0];
  for (const candidate of table) {
    if (taxable >= candidate.threshold) row = candidate;
  }

  const withholding = Math.round((taxable + 0.99) * row.rate - row.base);
  return Object.is(withholding, -0) ? 0 : withholding;
}

// Default items with isFreeloader flag added
const defaultSections = {
  needs: budgetDefs.needs.map((item) => ({
    ...item,
    isFreeloader: ["rent", "electricity", "internet", "phone", "rego"].includes(item.id),
  })),
  wants: budgetDefs.wants.map((item) => ({ ...item, isFreeloader: false })),
  savings: budgetDefs.savings.map((item) => ({ ...item, isFreeloader: false })),
};

const taxSituationOptions = [
  { value: "onlyJob", label: "Only job - claim tax-free threshold" },
  { value: "additionalJob", label: "Additional job - do not claim threshold" },
  { value: "noJobClaims", label: "No job claims the threshold" },
  { value: "allJobsClaim", label: "All jobs claim threshold (not recommended)" },
];

function profileForTaxSituation(profile, situation) {
  const match = String(profile).match(/^(.*) - (tax-free threshold|no tax-free threshold)$/);
  if (!match) return profile;

  const claimsThreshold = situation === "onlyJob" || situation === "allJobsClaim";
  return `${match[1]} - ${claimsThreshold ? "tax-free threshold" : "no tax-free threshold"}`;
}

function taxSituationForProfile(profile) {
  return String(profile).includes("no tax-free threshold") ? "additionalJob" : "onlyJob";
}

async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      signal: options.signal ?? AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new Error("The server took too long to respond. Please try again.");
    }
    throw error;
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error || "Request failed");
  return body;
}

export function useBudgetModel() {
  const [hoursWorked, setHoursWorkedRaw] = useState(0);
  const [hourlyRate, setHourlyRateRaw] = useState(0);
  const [nonTaxableIncome, setNonTaxableIncomeRaw] = useState(0);
  const [studentLoanRepayment, setStudentLoanRepaymentRaw] = useState(0);
  const [salarySacrifice, setSalarySacrificeRaw] = useState(0);
  const [otherDeductions, setOtherDeductionsRaw] = useState(0);
  const [taxYear, setTaxYearRaw] = useState(defaultTaxYear);
  const [taxProfile, setTaxProfileRaw] = useState("Standard - tax-free threshold");
  const [taxSituation, setTaxSituationRaw] = useState("onlyJob");
  const [leftoverDestination, setLeftoverDestinationRaw] = useState("None");
  const [freeloaderEnabled, setFreeloaderEnabledRaw] = useState(true);
  const [sections, setSectionsRaw] = useState(defaultSections);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [budgetReady, setBudgetReady] = useState(false);
  const [captures, setCaptures] = useState([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const reviewBackupRef = useRef(null);

  const resetBudget = () => {
    setHoursWorkedRaw(0);
    setHourlyRateRaw(0);
    setNonTaxableIncomeRaw(0);
    setStudentLoanRepaymentRaw(0);
    setSalarySacrificeRaw(0);
    setOtherDeductionsRaw(0);
    setTaxYearRaw(defaultTaxYear);
    setTaxProfileRaw("Standard - tax-free threshold");
    setTaxSituationRaw("onlyJob");
    setLeftoverDestinationRaw("None");
    setFreeloaderEnabledRaw(true);
    setSectionsRaw(defaultSections);
    setIsReviewing(false);
    reviewBackupRef.current = null;
  };

  const availableTaxProfiles = useMemo(
    () => Object.keys(taxTables[taxYear] ?? taxTables[defaultTaxYear] ?? {}),
    [taxYear]
  );

  const resolvedTaxProfile = availableTaxProfiles.includes(taxProfile)
    ? taxProfile
    : availableTaxProfiles[0] ?? "Standard - tax-free threshold";

  // Persist wrappers
  const persist = (setter) => (val) => setter(val);
  const setHoursWorked = persist(setHoursWorkedRaw);
  const setHourlyRate = persist(setHourlyRateRaw);
  const setNonTaxableIncome = persist(setNonTaxableIncomeRaw);
  const setStudentLoanRepayment = persist(setStudentLoanRepaymentRaw);
  const setSalarySacrifice = persist(setSalarySacrificeRaw);
  const setOtherDeductions = persist(setOtherDeductionsRaw);
  const setExtraIncome = setNonTaxableIncome;
  const setTaxProfile = (nextProfile) => {
    setTaxProfileRaw(nextProfile);
    if (availableTaxProfiles.includes(nextProfile)) setTaxSituationRaw(taxSituationForProfile(nextProfile));
  };
  const setTaxSituation = (nextSituation) => {
    const safeSituation = taxSituationOptions.some(({ value }) => value === nextSituation) ? nextSituation : "onlyJob";
    const nextProfile = profileForTaxSituation(taxProfile, safeSituation);
    setTaxSituationRaw(safeSituation);
    setTaxProfileRaw(availableTaxProfiles.includes(nextProfile) ? nextProfile : taxProfile);
  };
  const setLeftoverDestination = persist(setLeftoverDestinationRaw);
  const setFreeloaderEnabled = persist(setFreeloaderEnabledRaw);

  const setTaxYear = (nextYear) => {
    const safeYear = taxTables[nextYear] ? nextYear : defaultTaxYear;
    const nextProfiles = Object.keys(taxTables[safeYear] ?? {});
    const nextProfile = nextProfiles.includes(taxProfile) ? taxProfile : nextProfiles[0] ?? "Standard - tax-free threshold";
    setTaxYearRaw(safeYear);
    setTaxProfileRaw(nextProfile);
    setTaxSituationRaw(taxSituationForProfile(nextProfile));
  };

  const setSections = (next) => {
    const val = typeof next === "function" ? next(sections) : next;
    setSectionsRaw(val);
  };

  const applyBudget = (budget) => {
    setHoursWorkedRaw(Number(budget.hoursWorked) || 0);
    setHourlyRateRaw(Number(budget.hourlyRate) || 0);
    setNonTaxableIncomeRaw(Number(budget.nonTaxableIncome ?? budget.extraIncome) || 0);
    setStudentLoanRepaymentRaw(Number(budget.studentLoanRepayment) || 0);
    setSalarySacrificeRaw(Number(budget.salarySacrifice) || 0);
    setOtherDeductionsRaw(Number(budget.otherDeductions) || 0);
    setTaxYearRaw(taxTables[budget.taxYear] ? budget.taxYear : defaultTaxYear);
    const nextProfile = budget.taxProfile || "Standard - tax-free threshold";
    setTaxProfileRaw(nextProfile);
    setTaxSituationRaw(budget.taxSituation || taxSituationForProfile(nextProfile));
    setLeftoverDestinationRaw(budget.leftoverDestination || "None");
    setFreeloaderEnabledRaw(Boolean(budget.freeloaderEnabled ?? true));
    setSectionsRaw(budget.sections || defaultSections);
    setCaptures(Array.isArray(budget.captures) ? budget.captures : []);
  };

  const register = async (username, email, password) => {
    setAuthError("");
    const response = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
    resetBudget();
    setUser(response.user);
    setBudgetReady(true);
    if (!response.verificationEmailSent) {
      setVerificationMessage("Your account was created, but the verification email could not be sent. Try resending it.");
    }
  };

  const login = async (email, password) => {
    setAuthError("");
    const response = await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    resetBudget();
    setUser(response.user);
    const responseBudget = await apiRequest("/api/budget");
    if (responseBudget.budget) applyBudget(responseBudget.budget);
    setBudgetReady(true);
  };

  const logout = async () => {
    resetBudget();
    setUser(null);
    setBudgetReady(false);
    setAuthError("");
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      setAuthError("Signed out on this page, but the server could not clear the session. Try again after the connection recovers.");
    }
  };

  const updateAccount = async (details) => {
    const response = await apiRequest("/api/auth/account", {
      method: "PATCH",
      body: JSON.stringify(details),
    });
    setUser(response.user);
    if (response.verificationEmailSent === false) {
      setVerificationMessage("Email updated, but the verification email could not be sent. Try resending it.");
    } else if (response.verificationEmailSent) {
      setVerificationMessage(`Verification email sent to ${response.user.email}.`);
    }
  };

  const resendVerification = async () => {
    setVerificationBusy(true);
    setVerificationMessage("");
    try {
      await apiRequest("/api/auth/verification/resend", { method: "POST" });
      setVerificationMessage(`Verification email sent to ${user.email}.`);
    } catch (error) {
      setVerificationMessage(error.message);
    } finally {
      setVerificationBusy(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const verificationResult = params.get("email_verification");
    if (verificationResult) {
      setVerificationMessage(verificationResult === "success"
        ? "Email verified successfully."
        : "That verification link is invalid or expired.");
      params.delete("email_verification");
      const query = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    apiRequest("/api/auth/me", { signal: AbortSignal.timeout(5000) })
      .then(async ({ user: currentUser }) => {
        if (cancelled) return;
        setUser(currentUser);
        if (currentUser) {
          const { budget } = await apiRequest("/api/budget");
          if (budget) applyBudget(budget);
          setBudgetReady(true);
        }
        setAuthLoading(false);
      })
      .catch((error) => { if (!cancelled) { setAuthError(error.message); setAuthLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!user || !budgetReady || isReviewing) return undefined;
    const timer = setTimeout(() => {
      apiRequest("/api/budget", { method: "PUT", body: JSON.stringify({ budget: {
        version: 1, hoursWorked, hourlyRate, nonTaxableIncome, extraIncome: nonTaxableIncome,
        studentLoanRepayment, salarySacrifice, otherDeductions,
        taxYear, taxProfile: resolvedTaxProfile, taxSituation, leftoverDestination,
        freeloaderEnabled, sections, captures,
      } }) })
        .catch((error) => setAuthError(error.message));
    }, 300);
    return () => clearTimeout(timer);
  }, [user, budgetReady, isReviewing, hoursWorked, hourlyRate, nonTaxableIncome, studentLoanRepayment, salarySacrifice, otherDeductions, taxYear, resolvedTaxProfile, taxSituation, leftoverDestination, freeloaderEnabled, sections, captures]);

  const exportBudgetData = () => ({
    version: 1,
    exportedAt: new Date().toISOString(),
    hoursWorked,
    hourlyRate,
    nonTaxableIncome,
    extraIncome: nonTaxableIncome,
    studentLoanRepayment,
    salarySacrifice,
    otherDeductions,
    taxYear,
    taxProfile: resolvedTaxProfile,
    taxSituation,
    leftoverDestination: normalizedLeftoverDestination,
    freeloaderEnabled,
    sections,
    captures,
  });

  const captureBudget = async () => {
    const capture = {
      id: crypto.randomUUID(),
      capturedAt: new Date().toISOString(),
      hoursWorked,
      hourlyRate,
      grossIncome,
      payg,
      studentLoanRepayment,
      salarySacrifice,
      otherDeductions,
      payrollDeductions,
      netPay,
      needsBudget,
      wantsBudget,
      savingsBudget,
      needsRemaining,
      wantsRemaining,
      savingsRemaining,
      totalAllocated: needsTotal + wantsTotal + savingsTotal,
      sections: budgetSections.map(({ sectionKey, title, total, spent, remaining }) => ({ sectionKey, title, total, spent, remaining })),
      budget: exportBudgetData(),
    };
    const response = await apiRequest("/api/budget/captures", {
      method: "POST",
      body: JSON.stringify({ capture }),
    });
    setCaptures(response.captures || []);
    return capture;
  };

  const restoreCapture = (capture) => {
    if (!capture?.budget || typeof capture.budget !== "object") return false;
    if (!isReviewing) {
      reviewBackupRef.current = {
        hoursWorked,
        hourlyRate,
        nonTaxableIncome,
        studentLoanRepayment,
        salarySacrifice,
        otherDeductions,
        taxYear,
        taxProfile,
        taxSituation,
        leftoverDestination,
        freeloaderEnabled,
        sections,
      };
    }
    applyBudget({ ...capture.budget, captures });
    setIsReviewing(true);
    return true;
  };

  const exitReview = () => {
    const backup = reviewBackupRef.current;
    if (!backup) return;
    applyBudget({ ...backup, captures });
    reviewBackupRef.current = null;
    setIsReviewing(false);
  };

  const deleteCapture = async (captureId) => {
    const response = await apiRequest(`/api/budget/captures/${encodeURIComponent(captureId)}`, { method: "DELETE" });
    setCaptures(response.captures || []);
  };

  const importBudgetData = (payload) => {
    if (!payload || typeof payload !== "object") return false;

    const nextSections = payload.sections && typeof payload.sections === "object"
      ? payload.sections
      : defaultSections;

    const nextTaxYear = payload.taxYear && taxTables[payload.taxYear] ? payload.taxYear : taxYear;
    const nextProfiles = Object.keys(taxTables[nextTaxYear] ?? {});
    const nextProfile = payload.taxProfile && nextProfiles.includes(payload.taxProfile)
      ? payload.taxProfile
      : nextProfiles[0] ?? "Standard - tax-free threshold";

    const nextDestination = payload.leftoverDestination && payload.leftoverDestination !== "None"
      ? payload.leftoverDestination
      : "None";

    const nextNonTaxableIncome = Number(payload.nonTaxableIncome ?? payload.extraIncome ?? nonTaxableIncome) || 0;

    const nextValues = {
      hoursWorked: Number(payload.hoursWorked ?? hoursWorked) || 0,
      hourlyRate: Number(payload.hourlyRate ?? hourlyRate) || 0,
      nonTaxableIncome: nextNonTaxableIncome,
      studentLoanRepayment: Number(payload.studentLoanRepayment ?? studentLoanRepayment) || 0,
      salarySacrifice: Number(payload.salarySacrifice ?? salarySacrifice) || 0,
      otherDeductions: Number(payload.otherDeductions ?? otherDeductions) || 0,
      freeloaderEnabled: Boolean(payload.freeloaderEnabled ?? freeloaderEnabled),
      taxYear: nextTaxYear,
      taxProfile: nextProfile,
      taxSituation: payload.taxSituation || taxSituationForProfile(nextProfile),
      leftoverDestination: nextDestination,
      sections: nextSections,
    };

    setHoursWorkedRaw(nextValues.hoursWorked);
    setHourlyRateRaw(nextValues.hourlyRate);
    setNonTaxableIncomeRaw(nextValues.nonTaxableIncome);
    setStudentLoanRepaymentRaw(nextValues.studentLoanRepayment);
    setSalarySacrificeRaw(nextValues.salarySacrifice);
    setOtherDeductionsRaw(nextValues.otherDeductions);
    setFreeloaderEnabledRaw(nextValues.freeloaderEnabled);
    setTaxYearRaw(nextValues.taxYear);
    setTaxProfileRaw(nextValues.taxProfile);
    setTaxSituationRaw(nextValues.taxSituation);
    setLeftoverDestinationRaw(nextValues.leftoverDestination);
    setSectionsRaw(nextValues.sections);
    setCaptures(Array.isArray(payload.captures) ? payload.captures : []);

    return true;
  };

  // --- Section/item mutations ---
  const addItem = (sectionKey, newItem) => {
    setSections((prev) => ({
      ...prev,
      [sectionKey]: [...prev[sectionKey], newItem],
    }));
  };

  const removeItem = (sectionKey, id) => {
    setSections((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((item) => item.id !== id),
    }));
  };

  const updateItem = (sectionKey, id, changes) => {
    setSections((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].map((item) =>
        item.id === id ? { ...item, ...changes } : item
      ),
    }));
  };

  // Also store input values on the items themselves
  const setItemValue = (sectionKey, id, value) => {
    updateItem(sectionKey, id, { value });
  };

  // --- Calculations ---
  const taxableIncome = useMemo(
    () => hoursWorked * hourlyRate,
    [hoursWorked, hourlyRate]
  );
  const grossIncome = useMemo(
    () => taxableIncome + nonTaxableIncome,
    [taxableIncome, nonTaxableIncome]
  );
  const payg = useMemo(
    () => lookupWithholding(taxableIncome, taxTables[taxYear]?.[resolvedTaxProfile] ?? taxTables[defaultTaxYear][resolvedTaxProfile] ?? []),
    [taxableIncome, taxYear, resolvedTaxProfile]
  );
  const studentLoanIncludedInPayg = resolvedTaxProfile.startsWith("HELP -");
  const manualStudentLoanRepayment = studentLoanIncludedInPayg ? 0 : studentLoanRepayment;
  const payrollDeductions = useMemo(
    () => manualStudentLoanRepayment + salarySacrifice + otherDeductions,
    [manualStudentLoanRepayment, salarySacrifice, otherDeductions]
  );
  const netPay = useMemo(() => taxableIncome - payg - payrollDeductions + nonTaxableIncome, [taxableIncome, payg, payrollDeductions, nonTaxableIncome]);

  const needsBudget = netPay * 0.5;
  const wantsBudget = netPay * 0.3;
  const savingsBudget = netPay * 0.2;

  const categoryBudget = { needs: needsBudget, wants: wantsBudget, savings: savingsBudget };

  const resolved = useMemo(() => {
    const result = { needs: {}, wants: {}, savings: {} };
    for (const [key, items] of Object.entries(sections)) {
      const budget = categoryBudget[key] ?? 0;
      for (const item of items) {
        result[key][item.id] = item.mode === "fixed" ? item.value : budget * item.value;
      }
    }
    return result;
  }, [sections, needsBudget, wantsBudget, savingsBudget]);

  const needsTotal = sum(Object.values(resolved.needs));
  const wantsTotal = sum(Object.values(resolved.wants));
  const savingsTotal = sum(Object.values(resolved.savings));

  const needsRemaining = needsBudget - needsTotal;
  const wantsRemaining = wantsBudget - wantsTotal;
  const savingsRemaining = savingsBudget - savingsTotal;

  const leftoverAccountOptions = useMemo(() => {
    const names = new Set();
    for (const items of Object.values(sections)) {
      for (const item of items) {
        const trimmed = String(item.account || "").trim();
        if (trimmed && trimmed !== "None") names.add(trimmed);
      }
    }
    return [...names];
  }, [sections]);

  const normalizedLeftoverDestination =
    leftoverDestination &&
      leftoverDestination !== "None" &&
      leftoverAccountOptions.includes(leftoverDestination)
      ? leftoverDestination
      : "None";

  // Dynamic freeloader: sum of computed values for items with isFreeloader=true
  const freedBills = useMemo(() => {
    if (!freeloaderEnabled) return 0;

    let total = 0;
    for (const [key, items] of Object.entries(sections)) {
      for (const item of items) {
        if (item.isFreeloader) total += resolved[key][item.id] ?? 0;
      }
    }
    return total;
  }, [sections, resolved, freeloaderEnabled]);

  const freeloaderMoney = freeloaderEnabled ? freedBills : 0;

  // Keep ordinary leftover separate from freeloader money for the dashboard cards.
  const totalLeftover = needsRemaining + wantsRemaining + savingsRemaining;
  const remainderToInvestments = totalLeftover;
  // Freeloader items are excluded from account totals, so include them when routing money.
  const routedRemainder = totalLeftover + freedBills;
  // Keep totalFreed as an alias for anything referencing it
  const totalFreed = totalLeftover;

  // --- Account totals: sum computed values grouped by account name ---
  // Leftover money can be routed to a chosen account, or left unallocated.
  const accountTotals = useMemo(() => {
    const totals = {};
    for (const [key, items] of Object.entries(sections)) {
      for (const item of items) {
        if (freeloaderEnabled && item.isFreeloader) continue;

        const account = String(item.account || "").trim();
        if (!account) continue;

        const computed = resolved[key]?.[item.id] ?? 0;
        totals[account] = (totals[account] ?? 0) + computed;
      }
    }

    if (routedRemainder > 0 && normalizedLeftoverDestination !== "None") {
      totals[normalizedLeftoverDestination] = (totals[normalizedLeftoverDestination] ?? 0) + routedRemainder;
    }

    return Object.entries(totals)
      .map(([account, total]) => ({ account, total }))
      .sort((a, b) => b.total - a.total);
  }, [sections, resolved, routedRemainder, normalizedLeftoverDestination, freeloaderEnabled]);

  const sectionMeta = [
    { key: "needs", title: "Needs", color: "green", total: needsBudget, spent: needsTotal, remaining: needsRemaining },
    { key: "wants", title: "Wants", color: "indigo", total: wantsBudget, spent: wantsTotal, remaining: wantsRemaining },
    { key: "savings", title: "Savings", color: "orange", total: savingsBudget, spent: savingsTotal, remaining: savingsRemaining },
  ];

  const budgetSections = sectionMeta.map(({ key, ...meta }) => ({
    ...meta,
    sectionKey: key,
    items: (sections[key] || []).map((item) => ({
      ...item,
      computed: resolved[key]?.[item.id] ?? 0,
    })),
  }));

  return {
    user, authLoading, authError, setAuthError, register, login, logout, updateAccount,
    verificationMessage, verificationBusy, resendVerification,
    hoursWorked, setHoursWorked,
    hourlyRate, setHourlyRate,
    nonTaxableIncome, setNonTaxableIncome,
    studentLoanRepayment, setStudentLoanRepayment,
    salarySacrifice, setSalarySacrifice,
    otherDeductions, setOtherDeductions,
    extraIncome: nonTaxableIncome,
    setExtraIncome,
    taxYear, setTaxYear,
    taxSituation, setTaxSituation, taxSituationOptions,
    taxProfile: resolvedTaxProfile,
    taxProfiles: availableTaxProfiles,
    setTaxProfile,
    leftoverDestination: normalizedLeftoverDestination,
    setLeftoverDestination,
    leftoverAccountOptions,
    freeloaderEnabled,
    setFreeloaderEnabled,
    exportBudgetData,
    importBudgetData,
    captures,
    captureBudget,
    restoreCapture,
    deleteCapture,
    isReviewing,
    exitReview,
    taxableIncome, grossIncome, payg, payrollDeductions, netPay, studentLoanIncludedInPayg,
    budgetSections,
    needsBudget, wantsBudget, savingsBudget,
    needsRemaining, wantsRemaining, savingsRemaining,
    freeloaderMoney, totalFreed, remainderToInvestments,
    addItem, removeItem, updateItem, setItemValue,
    accountTotals,
  };
}