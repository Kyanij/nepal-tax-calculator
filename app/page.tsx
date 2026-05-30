
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import {
  Calculator,
  TrendingDown,
  TrendingUp,
  Wallet,
  Shield,
  PiggyBank,
  ChevronDown,
  ChevronUp,
  Info,
  Moon,
  Sun,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  User,
  Receipt,
  BarChart3,
  Layers,
  Sparkles,
  Landmark,
  Briefcase,
} from "lucide-react";

// ─── Types ───
interface TaxSlab {
  min: number;
  max: number;
  rate: number;
  label: string;
}

interface TaxBreakdown {
  slab: TaxSlab;
  amountInSlab: number;
  taxForSlab: number;
}

interface CalculationResult {
  monthlyBasic: number;
  annualBasic: number;
  employerSSF: number;
  employeeSSF: number;
  annualCIT: number;
  citDeduction: number;
  grossIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  totalTax: number;
  monthlyTax: number;
  takeHomeAnnual: number;
  takeHomeMonthly: number;
  breakdown: TaxBreakdown[];
  oldRegimeTax: number;
  savings: number;
}

// ─── Tax Slabs 2083/84 (New) ───
const NEW_TAX_SLABS: TaxSlab[] = [
  { min: 0, max: 1_000_000, rate: 0.01, label: "Up to Rs.10 Lakhs" },
  { min: 1_000_001, max: 1_500_000, rate: 0.10, label: "Rs.10 - 15 Lakhs" },
  { min: 1_500_001, max: 2_500_000, rate: 0.20, label: "Rs.15 - 25 Lakhs" },
  { min: 2_500_001, max: 4_000_000, rate: 0.27, label: "Rs.25 - 40 Lakhs" },
  { min: 4_000_001, max: Infinity, rate: 0.29, label: "Above Rs.40 Lakhs" },
];

// ─── Old Tax Slabs 2082/83 ───
const OLD_TAX_SLABS: TaxSlab[] = [
  { min: 0, max: 500_000, rate: 0, label: "Up to Rs.5 Lakhs" },
  { min: 500_001, max: 700_000, rate: 0.10, label: "Rs.5 - 7 Lakhs" },
  { min: 700_001, max: 1_000_000, rate: 0.20, label: "Rs.7 - 10 Lakhs" },
  { min: 1_000_001, max: 2_000_000, rate: 0.30, label: "Rs.10 - 20 Lakhs" },
  { min: 2_000_001, max: 5_000_000, rate: 0.36, label: "Rs.20 - 50 Lakhs" },
  { min: 5_000_001, max: Infinity, rate: 0.39, label: "Above Rs.50 Lakhs" },
];

// ─── Colors ───
const CHART_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F59E0B",
  "#EF4444",
];

const PIE_COLORS = {
  takeHome: "#10B981",
  tax: "#EF4444",
  ssf: "#6366F1",
  cit: "#F59E0B",
};

// ─── Utility Functions ───
const formatCurrency = (amount: number) => {
  return "Rs." + amount.toLocaleString("en-IN");
};

const formatCompact = (amount: number) => {
  if (amount >= 1_000_000) return "Rs." + (amount / 1_000_000).toFixed(1) + "L";
  if (amount >= 100_000) return "Rs." + (amount / 100_000).toFixed(1) + "K";
  return "Rs." + amount.toLocaleString("en-IN");
};

const calculateTax = (income: number, slabs: TaxSlab[]): { totalTax: number; breakdown: TaxBreakdown[] } => {
  let remaining = income;
  let totalTax = 0;
  const breakdown: TaxBreakdown[] = [];

  for (const slab of slabs) {
    if (remaining <= 0) break;
    const slabSize = slab.max === Infinity ? remaining : slab.max - slab.min;
    const amountInSlab = Math.min(remaining, slabSize);
    const taxForSlab = amountInSlab * slab.rate;
    totalTax += taxForSlab;
    breakdown.push({ slab, amountInSlab, taxForSlab });
    remaining -= amountInSlab;
  }

  return { totalTax, breakdown };
};

// ─── Components ───

const Card = ({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden ${className}`}
  >
    {children}
  </motion.div>
);

const InputField = ({
  label,
  labelNp,
  value,
  onChange,
  icon: Icon,
  placeholder = "0",
  helper,
  max,
}: {
  label: string;
  labelNp?: string;
  value: string;
  onChange: (val: string) => void;
  icon: React.ElementType;
  placeholder?: string;
  helper?: string;
  max?: number;
}) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
      <Icon className="w-4 h-4 text-blue-500" />
      {label}
      {labelNp && <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">({labelNp})</span>}
    </label>
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">Rs.</span>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (max && val && Number(val) > max) return;
          onChange(val);
        }}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
      />
    </div>
    {helper && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{helper}</p>}
  </div>
);

const StatCard = ({
  label,
  labelNp,
  value,
  icon: Icon,
  color,
  delay = 0,
  trend,
  large,
}: {
  label: string;
  labelNp?: string;
  value: string;
  icon: React.ElementType;
  color: string;
  delay?: number;
  trend?: "up" | "down" | "neutral";
  large?: boolean;
}) => {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
    emerald: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400",
    rose: "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400",
    amber: "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400",
    violet: "bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow ${
        large ? "p-6" : "p-5"
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${colorMap[color] || colorMap.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            trend === "up" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" :
            trend === "down" ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400" :
            "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
          }`}>
            {trend === "up" ? "You Save" : trend === "down" ? "Higher" : "Same"}
          </span>
        )}
      </div>
      <p className={`${large ? "text-3xl" : "text-2xl"} font-bold text-slate-900 dark:text-white tracking-tight`}>{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">{label}</p>
      {labelNp && <p className="text-xs text-slate-400 dark:text-slate-500">{labelNp}</p>}
    </motion.div>
  );
};

// ─── Main App ───
export default function NepalTaxCalculator() {
  const [monthlyBasic, setMonthlyBasic] = useState("");
  const [monthlyCIT, setMonthlyCIT] = useState("0");
  const [annualBonus, setAnnualBonus] = useState("0");
  const [otherAllowances, setOtherAllowances] = useState("0");
  const [isSSF, setIsSSF] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "breakdown" | "comparison">("overview");
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  const result = useMemo<CalculationResult | null>(() => {
    const basic = Number(monthlyBasic) || 0;
    const cit = Number(monthlyCIT) || 0;
    const bonus = Number(annualBonus) || 0;
    const allowances = Number(otherAllowances) || 0;

    if (basic <= 0) return null;

    const annualBasic = basic * 12;
    const employerSSF = isSSF ? annualBasic * 0.20 : 0;
    const employeeSSF = isSSF ? annualBasic * 0.11 : 0;
    const annualCIT = cit * 12;

    const grossIncome = annualBasic + employerSSF + bonus + allowances;

    const maxCIT = 300_000;
    const maxCombined = 500_000;
    const citDeduction = Math.min(annualCIT, maxCIT, Math.max(0, maxCombined - employeeSSF));
    const totalDeductions = employeeSSF + citDeduction;

    const taxableIncome = Math.max(0, grossIncome - totalDeductions);

    const { totalTax: newTax, breakdown } = calculateTax(taxableIncome, NEW_TAX_SLABS);
    const { totalTax: oldTax } = calculateTax(taxableIncome, OLD_TAX_SLABS);

    const takeHomeAnnual = annualBasic + bonus + allowances - newTax - employeeSSF - annualCIT;
    const takeHomeMonthly = takeHomeAnnual / 12;
    const monthlyTax = newTax / 12;
    const savings = oldTax - newTax;

    return {
      monthlyBasic: basic,
      annualBasic,
      employerSSF,
      employeeSSF,
      annualCIT,
      citDeduction,
      grossIncome,
      totalDeductions,
      taxableIncome,
      totalTax: newTax,
      monthlyTax,
      takeHomeAnnual,
      takeHomeMonthly,
      breakdown,
      oldRegimeTax: oldTax,
      savings,
    };
  }, [monthlyBasic, monthlyCIT, annualBonus, otherAllowances, isSSF]);

  const pieData = useMemo(() => {
    if (!result) return [];
    return [
      { name: "Take Home", value: result.takeHomeAnnual, color: PIE_COLORS.takeHome },
      { name: "Income Tax", value: result.totalTax, color: PIE_COLORS.tax },
      { name: "Employee SSF", value: result.employeeSSF, color: PIE_COLORS.ssf },
      { name: "CIT Contribution", value: result.annualCIT, color: PIE_COLORS.cit },
    ].filter((d) => d.value > 0);
  }, [result]);

  const slabChartData = useMemo(() => {
    if (!result) return [];
    return result.breakdown.map((b, i) => ({
      name: b.slab.label,
      amount: b.amountInSlab,
      tax: b.taxForSlab,
      rate: b.slab.rate * 100,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [result]);

  const comparisonData = useMemo(() => {
    if (!result) return [];
    const incomes = [500000, 1000000, 1500000, 2000000, 3000000, 4000000, 5000000, 7000000, 10000000];
    return incomes.map((inc) => {
      const newT = calculateTax(inc, NEW_TAX_SLABS).totalTax;
      const oldT = calculateTax(inc, OLD_TAX_SLABS).totalTax;
      return {
        income: inc,
        newTax: newT,
        oldTax: oldT,
        savings: oldT - newT,
      };
    });
  }, [result]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-violet-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">Salary Tax Calculator</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">FY 2083/84 (2026/27) | नेपाल आयकर क्यालकुलेटर</p>
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-violet-600 to-indigo-700 text-white p-8 sm:p-10 shadow-2xl shadow-blue-500/20"
        >
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-semibold text-blue-100 uppercase tracking-wider">Budget 2083/84 | बजेट २०८३/८४</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold mb-3">New Tax Slabs Simplified</h2>
            <p className="text-blue-100 max-w-xl text-base sm:text-lg leading-relaxed">
              Income tax exemption doubled to <span className="font-bold text-white">Rs.10 Lakhs</span>. Maximum rate reduced from 39% to <span className="font-bold text-white">29%</span>. Same rates for married & unmarried.
            </p>
            <div className="mt-5 sm:mt-6 flex flex-wrap gap-2 sm:gap-3">
              {[
                { label: "Rs.10L Exemption", sub: "छुट सीमा", icon: Shield },
                { label: "29% Max Rate", sub: "अधिकतम दर", icon: TrendingDown },
                { label: "5 Slabs Only", sub: "सरलीकरण", icon: Layers },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-white/15 backdrop-blur-sm rounded-full text-xs sm:text-sm font-semibold border border-white/20">
                  <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {item.label}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <Card className="lg:col-span-1 p-5 sm:p-6" delay={0.1}>
            <div className="flex items-center gap-2 mb-5">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Your Income</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">तपाईंको आम्दानी</p>
              </div>
            </div>
            <div className="space-y-4">
              <InputField
                label="Monthly Basic Salary"
                labelNp="मासिक आधारभूत तलब"
                value={monthlyBasic}
                onChange={setMonthlyBasic}
                icon={Building2}
                placeholder="50000"
              />
              <InputField
                label="Monthly CIT Contribution"
                labelNp="मासिक CIT योगदान (ऐच्छिक)"
                value={monthlyCIT}
                onChange={setMonthlyCIT}
                icon={PiggyBank}
                placeholder="0"
                helper="Max Rs.25,000/month"
                max={25000}
              />
              <InputField
                label="Annual Bonus"
                labelNp="वार्षिक बोनस"
                value={annualBonus}
                onChange={setAnnualBonus}
                icon={Receipt}
                placeholder="0"
                helper="Festival / performance bonus"
              />
              <InputField
                label="Other Annual Allowances"
                labelNp="अन्य भत्ता"
                value={otherAllowances}
                onChange={setOtherAllowances}
                icon={Receipt}
                placeholder="0"
                helper="Dearness, special allowance"
              />

              <div className="pt-1">
                <label className="flex items-center gap-3 p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors">
                  <input
                    type="checkbox"
                    checked={isSSF}
                    onChange={(e) => setIsSSF(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">Enrolled in SSF</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">सामाजिक सुरक्षा कोष (20% + 11%)</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Quick Summary on Mobile - visible only when result exists */}
            {result && (
              <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-700 lg:hidden">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Quick Summary</p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Monthly Take Home</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(Math.round(result.takeHomeMonthly))}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Monthly Tax</span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400">{formatCurrency(Math.round(result.monthlyTax))}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Results Section */}
          <div className="lg:col-span-2 space-y-6">
            {result && (
              <>
                {/* Hero Take-Home Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white p-6 sm:p-8 shadow-xl shadow-emerald-500/20"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <Wallet className="w-5 h-5 text-emerald-100" />
                      <span className="text-sm font-semibold text-emerald-100 uppercase tracking-wider">Monthly Take Home | मासिक हातमा आउने</span>
                    </div>
                    <p className="text-4xl sm:text-5xl font-bold tracking-tight">{formatCurrency(Math.round(result.takeHomeMonthly))}</p>
                    <div className="mt-4 flex flex-wrap gap-4 sm:gap-6 text-sm">
                      <div>
                        <p className="text-emerald-200">Annual</p>
                        <p className="font-bold text-lg">{formatCurrency(Math.round(result.takeHomeAnnual))}</p>
                      </div>
                      <div>
                        <p className="text-emerald-200">Monthly Tax (TDS)</p>
                        <p className="font-bold text-lg">{formatCurrency(Math.round(result.monthlyTax))}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Savings Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl shadow-violet-500/20"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="w-5 h-5 text-violet-100" />
                      <span className="text-sm font-semibold text-violet-100 uppercase tracking-wider">You Save with New Regime | तपाईंको बचत</span>
                    </div>
                    <p className="text-4xl sm:text-5xl font-bold tracking-tight">
                      {result.savings > 0 ? formatCurrency(Math.round(result.savings)) : "Rs.0"}
                    </p>
                    <p className="text-violet-200 text-sm mt-1">Annual savings vs Old Regime (2082/83)</p>
                    <div className="mt-4 flex flex-wrap gap-4 sm:gap-6 text-sm">
                      <div>
                        <p className="text-violet-200">Monthly Savings</p>
                        <p className="font-bold text-lg">{formatCurrency(Math.round(result.savings / 12))}</p>
                      </div>
                      <div>
                        <p className="text-violet-200">Old Regime Tax</p>
                        <p className="font-bold text-lg">{formatCurrency(Math.round(result.oldRegimeTax))}</p>
                      </div>
                      <div>
                        <p className="text-violet-200">New Regime Tax</p>
                        <p className="font-bold text-lg">{formatCurrency(Math.round(result.totalTax))}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Key Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  <StatCard
                    label="Monthly Tax"
                    labelNp="मासिक कर"
                    value={formatCurrency(Math.round(result.monthlyTax))}
                    icon={Receipt}
                    color="rose"
                    delay={0.1}
                  />
                  <StatCard
                    label="Taxable Income"
                    labelNp="करयोग्य आय"
                    value={formatCompact(result.taxableIncome)}
                    icon={Landmark}
                    color="blue"
                    delay={0.2}
                  />
                  <StatCard
                    label="Old Regime Tax"
                    labelNp="पुरानो कर"
                    value={formatCurrency(Math.round(result.oldRegimeTax))}
                    icon={Briefcase}
                    color="amber"
                    delay={0.3}
                  />
                </div>

                {/* Tabs */}
                <Card delay={0.2}>
                  <div className="border-b border-slate-200 dark:border-slate-800">
                    <div className="flex p-1.5 gap-1">
                      {[
                        { id: "overview" as const, label: "Overview", labelNp: "सिंहावलोकन", icon: BarChart3 },
                        { id: "breakdown" as const, label: "Slab Breakdown", labelNp: "स्ल्याब विवरण", icon: Layers },
                        { id: "comparison" as const, label: "Old vs New", labelNp: "पुरानो vs नयाँ", icon: TrendingUp },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                            activeTab === tab.id
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <tab.icon className="w-4 h-4" />
                          <span className="hidden sm:inline">{tab.label}</span>
                          <span className="sm:hidden">{tab.labelNp}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-6">
                    <AnimatePresence mode="wait">
                      {activeTab === "overview" && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-6"
                        >
                          <div className="grid md:grid-cols-2 gap-6">
                            {/* Pie Chart */}
                            <div className="space-y-4">
                              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Income Distribution | आम्दानी वितरण</h4>
                              <div className="h-56 sm:h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                    <Pie
                                      data={pieData}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={55}
                                      outerRadius={85}
                                      paddingAngle={4}
                                      dataKey="value"
                                      strokeWidth={0}
                                    >
                                      {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                      ))}
                                    </Pie>
                                    <Tooltip
                                      formatter={(value: number) => formatCurrency(value)}
                                      contentStyle={{
                                        backgroundColor: darkMode ? "#1e293b" : "#fff",
                                        border: `1px solid ${darkMode ? "#334155" : "#e2e8f0"}`,
                                        borderRadius: "12px",
                                        color: darkMode ? "#fff" : "#1e293b",
                                      }}
                                    />
                                  </PieChart>
                                </ResponsiveContainer>
                              </div>
                              <div className="space-y-2">
                                {pieData.map((item) => (
                                  <div key={item.name} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                      <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                                    </div>
                                    <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(item.value)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Tax Summary */}
                            <div className="space-y-4">
                              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Tax Summary | कर सारांश</h4>
                              <div className="space-y-0">
                                {[
                                  { label: "Gross Annual Income", value: result.grossIncome, color: "text-slate-900 dark:text-white", bold: false },
                                  { label: "Employer SSF (20%)", value: result.employerSSF, color: "text-blue-600 dark:text-blue-400", prefix: "+", bold: false },
                                  { label: "Employee SSF (11%)", value: -result.employeeSSF, color: "text-indigo-600 dark:text-indigo-400", prefix: "-", bold: false },
                                  { label: "CIT Deduction", value: -result.citDeduction, color: "text-amber-600 dark:text-amber-400", prefix: "-", bold: false },
                                  { label: "Taxable Income", value: result.taxableIncome, color: "text-blue-600 dark:text-blue-400 font-bold", bold: true },
                                  { label: "Total Annual Tax", value: -result.totalTax, color: "text-rose-600 dark:text-rose-400", prefix: "-", bold: false },
                                ].map((item, i) => (
                                  <div key={item.label} className={`flex justify-between items-center py-2.5 ${i === 4 || i === 5 ? 'border-t border-slate-200 dark:border-slate-700' : 'border-b border-slate-100 dark:border-slate-800'}`}>
                                    <span className={`text-sm ${item.bold ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>{item.label}</span>
                                    <span className={`text-sm font-semibold ${item.color}`}>
                                      {item.prefix || ""}{formatCurrency(Math.abs(item.value))}
                                    </span>
                                  </div>
                                ))}
                                <div className="flex justify-between items-center pt-3 border-t-2 border-emerald-200 dark:border-emerald-800">
                                  <span className="text-base font-bold text-slate-900 dark:text-white">Annual Take Home</span>
                                  <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(Math.round(result.takeHomeAnnual))}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "breakdown" && (
                        <motion.div
                          key="breakdown"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-6"
                        >
                          <div className="h-64 sm:h-72">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={slabChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#334155" : "#e2e8f0"} vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 11, fill: darkMode ? "#94a3b8" : "#64748b" }} axisLine={false} tickLine={false} />
                                <YAxis
                                  tickFormatter={(val) => formatCompact(val)}
                                  tick={{ fontSize: 11, fill: darkMode ? "#94a3b8" : "#64748b" }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <Tooltip
                                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                                  contentStyle={{
                                    backgroundColor: darkMode ? "#1e293b" : "#fff",
                                    border: `1px solid ${darkMode ? "#334155" : "#e2e8f0"}`,
                                    borderRadius: "12px",
                                  }}
                                />
                                <Bar dataKey="tax" name="Tax Amount" radius={[8, 8, 0, 0]}>
                                  {slabChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>

                          <div className="space-y-3">
                            {result.breakdown.map((b, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800"
                              >
                                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0" style={{ backgroundColor: CHART_COLORS[i] }}>
                                  {(b.slab.rate * 100).toFixed(0)}%
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="font-semibold text-slate-900 dark:text-white text-sm">{b.slab.label}</span>
                                    <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{formatCurrency(Math.round(b.taxForSlab))}</span>
                                  </div>
                                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${(b.amountInSlab / (result.taxableIncome || 1)) * 100}%` }}
                                      transition={{ duration: 0.8, delay: i * 0.1 }}
                                      className="h-full rounded-full"
                                      style={{ backgroundColor: CHART_COLORS[i] }}
                                    />
                                  </div>
                                  <div className="flex justify-between mt-1">
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                      Taxable: {formatCurrency(Math.round(b.amountInSlab))}
                                    </span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                      Rate: {(b.slab.rate * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "comparison" && (
                        <motion.div
                          key="comparison"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-6"
                        >
                          {/* Side-by-side Slab Comparison */}
                          <div className="grid sm:grid-cols-2 gap-4">
                            {/* New Slabs */}
                            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="w-3 h-3 rounded-full bg-blue-500" />
                                <h5 className="text-sm font-bold text-blue-900 dark:text-blue-300">New 2083/84 | नयाँ</h5>
                              </div>
                              <div className="space-y-2">
                                {NEW_TAX_SLABS.map((slab, i) => (
                                  <div key={i} className="flex justify-between items-center text-sm">
                                    <span className="text-blue-800 dark:text-blue-300">{slab.label}</span>
                                    <span className="font-bold text-blue-900 dark:text-blue-200">{(slab.rate * 100).toFixed(0)}%</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            {/* Old Slabs */}
                            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="w-3 h-3 rounded-full bg-rose-500" />
                                <h5 className="text-sm font-bold text-rose-900 dark:text-rose-300">Old 2082/83 | पुरानो</h5>
                              </div>
                              <div className="space-y-2">
                                {OLD_TAX_SLABS.map((slab, i) => (
                                  <div key={i} className="flex justify-between items-center text-sm">
                                    <span className="text-rose-800 dark:text-rose-300">{slab.label}</span>
                                    <span className="font-bold text-rose-900 dark:text-rose-200">{(slab.rate * 100).toFixed(0)}%</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="h-64 sm:h-72">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={comparisonData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                  <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                  </linearGradient>
                                  <linearGradient id="colorOld" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#334155" : "#e2e8f0"} vertical={false} />
                                <XAxis
                                  dataKey="income"
                                  tickFormatter={(val) => formatCompact(val)}
                                  tick={{ fontSize: 11, fill: darkMode ? "#94a3b8" : "#64748b" }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis
                                  tickFormatter={(val) => formatCompact(val)}
                                  tick={{ fontSize: 11, fill: darkMode ? "#94a3b8" : "#64748b" }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <Tooltip
                                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                                  contentStyle={{
                                    backgroundColor: darkMode ? "#1e293b" : "#fff",
                                    border: `1px solid ${darkMode ? "#334155" : "#e2e8f0"}`,
                                    borderRadius: "12px",
                                  }}
                                />
                                <Area type="monotone" dataKey="newTax" name="New Regime (2083/84)" stroke="#3B82F6" fillOpacity={1} fill="url(#colorNew)" strokeWidth={2} />
                                <Area type="monotone" dataKey="oldTax" name="Old Regime (2082/83)" stroke="#EF4444" fillOpacity={1} fill="url(#colorOld)" strokeWidth={2} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                  <th className="text-left py-3 px-3 sm:px-4 font-semibold text-slate-700 dark:text-slate-300">Annual Income</th>
                                  <th className="text-right py-3 px-3 sm:px-4 font-semibold text-blue-600 dark:text-blue-400">New Tax</th>
                                  <th className="text-right py-3 px-3 sm:px-4 font-semibold text-rose-600 dark:text-rose-400">Old Tax</th>
                                  <th className="text-right py-3 px-3 sm:px-4 font-semibold text-emerald-600 dark:text-emerald-400">You Save</th>
                                </tr>
                              </thead>
                              <tbody>
                                {comparisonData.map((row, i) => (
                                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="py-3 px-3 sm:px-4 font-medium text-slate-900 dark:text-white">{formatCurrency(row.income)}</td>
                                    <td className="text-right py-3 px-3 sm:px-4 text-slate-700 dark:text-slate-300">{formatCurrency(row.newTax)}</td>
                                    <td className="text-right py-3 px-3 sm:px-4 text-slate-700 dark:text-slate-300">{formatCurrency(row.oldTax)}</td>
                                    <td className="text-right py-3 px-3 sm:px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                                      {row.savings > 0 ? formatCurrency(row.savings) : "\u2014"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Card>

                {/* Detailed Calculation */}
                <Card delay={0.3}>
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <Calculator className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Detailed Calculation | विस्तृत गणना</h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Step-by-step tax computation</p>
                      </div>
                    </div>
                    {showDetails ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </button>
                  <AnimatePresence>
                    {showDetails && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 space-y-3">
                          <div className="space-y-3 text-sm">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                              <p className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Step 1: Gross Annual Income | कुल वार्षिक आम्दानी</p>
                              <p className="text-slate-700 dark:text-slate-300">
                                Basic Salary x 12 = {formatCurrency(result.annualBasic)}
                              </p>
                              {isSSF && (
                                <p className="text-slate-700 dark:text-slate-300">
                                  Employer SSF (20%) = {formatCurrency(result.employerSSF)}
                                </p>
                              )}
                              {result.annualCIT > 0 && (
                                <p className="text-slate-700 dark:text-slate-300">
                                  CIT Contribution = {formatCurrency(result.annualCIT)}
                                </p>
                              )}
                              <p className="font-semibold text-slate-900 dark:text-white mt-2 pt-2 border-t border-blue-200 dark:border-blue-800">
                                Total Gross Income = {formatCurrency(result.grossIncome)}
                              </p>
                            </div>

                            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                              <p className="font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Step 2: Deductions | कटौती</p>
                              {isSSF && (
                                <p className="text-slate-700 dark:text-slate-300">
                                  Employee SSF (11%) = {formatCurrency(result.employeeSSF)}
                                </p>
                              )}
                              <p className="text-slate-700 dark:text-slate-300">
                                CIT Deduction (max Rs.3L, combined max Rs.5L) = {formatCurrency(result.citDeduction)}
                              </p>
                              <p className="font-semibold text-slate-900 dark:text-white mt-2 pt-2 border-t border-indigo-200 dark:border-indigo-800">
                                Total Deductions = {formatCurrency(result.totalDeductions)}
                              </p>
                            </div>

                            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800">
                              <p className="font-semibold text-emerald-900 dark:text-emerald-300 mb-2">Step 3: Taxable Income | करयोग्य आय</p>
                              <p className="text-slate-700 dark:text-slate-300">
                                Gross Income - Deductions = {formatCurrency(result.grossIncome)} - {formatCurrency(result.totalDeductions)}
                              </p>
                              <p className="font-semibold text-slate-900 dark:text-white mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-800">
                                Taxable Income = {formatCurrency(result.taxableIncome)}
                              </p>
                            </div>

                            <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-100 dark:border-rose-800">
                              <p className="font-semibold text-rose-900 dark:text-rose-300 mb-2">Step 4: Progressive Tax | प्रगतिशील कर</p>
                              {result.breakdown.map((b, i) => (
                                <p key={i} className="text-slate-700 dark:text-slate-300">
                                  {b.slab.label}: {formatCurrency(Math.round(b.amountInSlab))} x {(b.slab.rate * 100).toFixed(0)}% = {formatCurrency(Math.round(b.taxForSlab))}
                                </p>
                              ))}
                              <p className="font-semibold text-slate-900 dark:text-white mt-2 pt-2 border-t border-rose-200 dark:border-rose-800">
                                Total Annual Tax = {formatCurrency(Math.round(result.totalTax))}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </>
            )}

            {!result && (
              <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <Calculator className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Enter Your Salary | तलब प्रविष्ट गर्नुहोस्</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm text-sm sm:text-base">
                  Input your monthly basic salary to see your tax calculation, breakdown, and savings under the new 2083/84 regime.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tax Slabs Reference - Side by Side */}
        <Card delay={0.4}>
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                <Layers className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Tax Slabs Reference | कर स्ल्याब सन्दर्भ</h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">FY 2083/84 vs 2082/83 progressive tax rates</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {/* New Slabs */}
              <div className="rounded-xl border border-blue-200 dark:border-blue-800 overflow-hidden">
                <div className="bg-blue-600 text-white px-4 py-2.5">
                  <p className="font-bold text-sm">New 2083/84 | नयाँ कर स्ल्याब</p>
                </div>
                <div className="p-4 space-y-2.5">
                  {NEW_TAX_SLABS.map((slab, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: CHART_COLORS[i] }}>
                          {(slab.rate * 100).toFixed(0)}%
                        </div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">{slab.label}</span>
                      </div>
                      {slab.max === Infinity && (
                        <span className="text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-2 py-0.5 rounded-full">Max</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {/* Old Slabs */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="bg-slate-600 text-white px-4 py-2.5">
                  <p className="font-bold text-sm">Old 2082/83 | पुरानो कर स्ल्याब</p>
                </div>
                <div className="p-4 space-y-2.5">
                  {OLD_TAX_SLABS.map((slab, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold bg-slate-400 dark:bg-slate-600">
                          {(slab.rate * 100).toFixed(0)}%
                        </div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">{slab.label}</span>
                      </div>
                      {slab.max === Infinity && (
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">Max</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Info Cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: Shield,
              title: "SSF Benefits",
              titleNp: "सामाजिक सुरक्षा कोष",
              desc: "Employer contributes 20% of basic salary. Employee's 11% is fully tax deductible. Total 31% retirement savings.",
              color: "blue",
            },
            {
              icon: PiggyBank,
              title: "CIT Deduction",
              titleNp: "नागरिक लगानी कोष",
              desc: "CIT contributions up to Rs.3,00,000/year are deductible. Combined SSF+CIT limit is Rs.5,00,000.",
              color: "amber",
            },
            {
              icon: CheckCircle2,
              title: "Key Changes",
              titleNp: "मुख्य परिवर्तन",
              desc: "Exemption doubled to Rs.10L. Max rate reduced from 39% to 29%. Married & unmarried now have same tax rates.",
              color: "emerald",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`p-2.5 rounded-xl w-fit mb-3 ${
                item.color === "blue" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" :
                item.color === "amber" ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" :
                "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
              }`}>
                <item.icon className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-0.5">{item.title}</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">{item.titleNp}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <footer className="text-center py-6 sm:py-8 text-sm text-slate-500 dark:text-slate-400">
          <p className="flex items-center justify-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4" />
            This calculator is for estimation purposes only. Consult a tax professional for official filing.
          </p>
          <p>Based on Nepal Government Budget FY 2083/84 (2026/27) tax provisions.</p>
          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
            No data is stored or sent to any server. All calculations happen in your browser.
          </p>
        </footer>
      </main>
    </div>
  );
}
