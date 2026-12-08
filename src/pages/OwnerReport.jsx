import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  TrendingUp,
  TrendingDown,
  Wallet,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  Fuel,
  Truck,
  ShieldCheck,
  Route,
  Receipt,
} from "lucide-react";

const MARATHI_MONTHS = [
  "जानेवारी",
  "फेब्रुवारी",
  "मार्च",
  "एप्रिल",
  "मे",
  "जून",
  "जुलै",
  "ऑगस्ट",
  "सप्टेंबर",
  "ऑक्टोबर",
  "नोव्हेंबर",
  "डिसेंबर",
];

function readCachedArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function parseDateValue(val) {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate();
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function getMonthKey(val) {
  const d = parseDateValue(val);
  if (!d) return "unknown";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function formatMarathiMonth(monthKey) {
  if (!monthKey || monthKey === "unknown") return "इतर तारीख";
  const [y, m] = monthKey.split("-").map(Number);
  if (!y || !m) return monthKey;
  return `${MARATHI_MONTHS[m - 1]} ${y}`;
}

function getTripBusinessAmount(trip) {
  const paid = Number(trip.paidAmount ?? trip.partialPaidAmount ?? 0);
  const pending = Number(trip.pendingAmount ?? 0);
  const rate = Number(trip.tripRate ?? 0);
  if (rate > 0) {
    return Math.max(rate, paid + pending);
  }
  return paid + pending;
}

function getDriverPaymentCashOut(payment) {
  if (payment.paymentType === "उचल") {
    return Number(payment.amount || 0);
  }
  return Number(
    payment.netCashPaid !== undefined
      ? payment.netCashPaid
      : payment.amount || 0
  );
}

export default function OwnerReport({ onBack }) {
  // Default is "all" -> Overall report since app started
  const [selectedPeriod, setSelectedPeriod] = useState("all");

  const [trips, setTrips] = useState(() =>
    readCachedArray("owner_cached_trips")
  );
  const [expenses, setExpenses] = useState(() =>
    readCachedArray("owner_cached_expenses")
  );
  const [driverPayments, setDriverPayments] = useState(() =>
    readCachedArray("owner_cached_driver_payments")
  );

  // Real-time sync across Trips, Vehicle Expenses, and Driver Payments
  useEffect(() => {
    const unsubTrips = onSnapshot(
      collection(db, "trips"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTrips(list);
        localStorage.setItem("owner_cached_trips", JSON.stringify(list));
      },
      (err) => console.warn("Trips offline cache used:", err.message)
    );

    const unsubExpenses = onSnapshot(
      collection(db, "expenses"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setExpenses(list);
        localStorage.setItem("owner_cached_expenses", JSON.stringify(list));
      },
      (err) => console.warn("Expenses offline cache used:", err.message)
    );

    const unsubPayments = onSnapshot(
      collection(db, "driver_payments"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setDriverPayments(list);
        localStorage.setItem(
          "owner_cached_driver_payments",
          JSON.stringify(list)
        );
      },
      (err) => console.warn("Driver payments offline cache used:", err.message)
    );

    return () => {
      unsubTrips();
      unsubExpenses();
      unsubPayments();
    };
  }, []);

  // Build sorted list of all available Months from all 3 collections
  const currentMonthKey = getMonthKey(new Date().toISOString());
  const monthKeysSet = new Set([currentMonthKey]);

  trips.forEach((t) => {
    const mk = getMonthKey(t.createdAt);
    if (mk !== "unknown") monthKeysSet.add(mk);
  });
  expenses.forEach((e) => {
    const mk = getMonthKey(e.createdAt);
    if (mk !== "unknown") monthKeysSet.add(mk);
  });
  driverPayments.forEach((p) => {
    const mk = getMonthKey(p.paymentDate || p.createdAt);
    if (mk !== "unknown") monthKeysSet.add(mk);
  });

  const availableMonths = Array.from(monthKeysSet).sort((a, b) =>
    b.localeCompare(a)
  );

  // Filter records by selectedPeriod ("all" = Overall, or specific "YYYY-MM")
  const filteredTrips =
    selectedPeriod === "all"
      ? trips
      : trips.filter((t) => getMonthKey(t.createdAt) === selectedPeriod);

  const filteredExpenses =
    selectedPeriod === "all"
      ? expenses
      : expenses.filter((e) => getMonthKey(e.createdAt) === selectedPeriod);

  const filteredDriverPayments =
    selectedPeriod === "all"
      ? driverPayments
      : driverPayments.filter(
          (p) => getMonthKey(p.paymentDate || p.createdAt) === selectedPeriod
        );

  // ===========================================================================
  // 1. REVENUE / DHANDA CALCULATIONS
  // ===========================================================================
  const totalTripsCount = filteredTrips.length;

  const totalDhanda = filteredTrips.reduce(
    (sum, t) => sum + getTripBusinessAmount(t),
    0
  );

  const totalJamaReceived = filteredTrips.reduce(
    (sum, t) => sum + Number(t.paidAmount ?? t.partialPaidAmount ?? 0),
    0
  );

  const totalBakiPending = filteredTrips.reduce(
    (sum, t) => sum + Number(t.pendingAmount ?? 0),
    0
  );

  // ===========================================================================
  // 2. EXPENSE CALCULATIONS (VEHICLE EXPENSES + DRIVER PAYMENTS)
  // ===========================================================================
  const dieselExpense = filteredExpenses
    .filter((e) => e.category === "डिझेल")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const tollExpense = filteredExpenses
    .filter((e) => e.category === "टोल")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const repairExpense = filteredExpenses
    .filter((e) => e.category === "दुरुस्ती / पंक्चर")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const otherVehicleExpense = filteredExpenses
    .filter((e) => e.category === "इतर खर्च")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const totalVehicleExpenses = filteredExpenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  const ownerAddedVehicleExpense = filteredExpenses
    .filter((e) => e.paidBy === "owner")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const driverAddedVehicleExpense = filteredExpenses
    .filter((e) => e.paidBy === "driver")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  // Driver Payments (Pagar + Bhatta + Uchal cash paid out)
  const driverSalaryAllowancePaid = filteredDriverPayments
    .filter((p) => p.paymentType !== "उचल")
    .reduce((sum, p) => sum + getDriverPaymentCashOut(p), 0);

  const driverUchalPaid = filteredDriverPayments
    .filter((p) => p.paymentType === "उचल")
    .reduce((sum, p) => sum + getDriverPaymentCashOut(p), 0);

  const totalDriverPaymentsExpense =
    driverSalaryAllowancePaid + driverUchalPaid;

  // Combined Total Expense (Vehicle Expenses + Driver Payments)
  const grandTotalExpense = totalVehicleExpenses + totalDriverPaymentsExpense;

  // ===========================================================================
  // 3. NET PROFIT & ACTUAL CASH IN HAND
  // ===========================================================================
  // Net Earning = Total Business (Dhanda) - Total Expenses
  const netProfit = totalDhanda - grandTotalExpense;

  // Cash in Hand = Money Received (Jama) - Total Expenses
  const netCashInHand = totalJamaReceived - grandTotalExpense;

  // ===========================================================================
  // 4. MONTH-BY-MONTH BREAKDOWN (Shown in Overall View)
  // ===========================================================================
  const monthlyBreakdownList = availableMonths.map((mk) => {
    const mTrips = trips.filter((t) => getMonthKey(t.createdAt) === mk);
    const mExp = expenses.filter((e) => getMonthKey(e.createdAt) === mk);
    const mPay = driverPayments.filter(
      (p) => getMonthKey(p.paymentDate || p.createdAt) === mk
    );

    const mDhanda = mTrips.reduce(
      (sum, t) => sum + getTripBusinessAmount(t),
      0
    );
    const mJama = mTrips.reduce(
      (sum, t) => sum + Number(t.paidAmount ?? t.partialPaidAmount ?? 0),
      0
    );
    const mBaki = mTrips.reduce(
      (sum, t) => sum + Number(t.pendingAmount ?? 0),
      0
    );
    const mVehExp = mExp.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const mDrvPay = mPay.reduce(
      (sum, p) => sum + getDriverPaymentCashOut(p),
      0
    );
    const mTotalExp = mVehExp + mDrvPay;
    const mNetProfit = mDhanda - mTotalExp;

    return {
      monthKey: mk,
      label: formatMarathiMonth(mk),
      tripCount: mTrips.length,
      dhanda: mDhanda,
      jama: mJama,
      baki: mBaki,
      totalExpense: mTotalExp,
      netProfit: mNetProfit,
    };
  });

  const periodTitle =
    selectedPeriod === "all"
      ? "सुरुवातीपासून आतापर्यंत (एकूण अहवाल)"
      : `${formatMarathiMonth(selectedPeriod)} चा अहवाल`;

  return (
    <section className="mt-6 space-y-5">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        मुख्य मेनूवर जा
      </button>

      {/* Page Heading */}
      <div className="px-1">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-rose-400" />
          <h2 className="text-xl font-bold text-white">
            संपूर्ण व्यवसाय अहवाल (हिशोब)
          </h2>
        </div>
        <p className="text-sm text-slate-400 mt-0.5">
          एकूण धंदा, हातात आलेले पैसे, येणे बाकी, खर्च व निव्वळ कमाई पहा
        </p>
      </div>

      {/* Period Selector: Overall First (Default) + Month Buttons */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-rose-400" />
          कालावधी निवडा:
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedPeriod("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              selectedPeriod === "all"
                ? "bg-rose-500 text-white border-rose-400 shadow-md"
                : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
            }`}
          >
            सुरुवातीपासून एकूण (Overall)
          </button>

          {availableMonths.map((mk) => (
            <button
              key={mk}
              type="button"
              onClick={() => setSelectedPeriod(mk)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedPeriod === mk
                  ? "bg-rose-500 text-white border-rose-400 shadow-md"
                  : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              {formatMarathiMonth(mk)}
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 1. HERO PROFIT & BUSINESS SUMMARY CARD                              */}
      {/* =================================================================== */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border shadow-xl space-y-4 ${
          netProfit >= 0
            ? "bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border-emerald-500/40"
            : "bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/40 border-rose-500/40"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <span className="text-xs sm:text-sm font-bold text-amber-300">
            {periodTitle}
          </span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-200 flex items-center gap-1.5">
            <Route className="w-3.5 h-3.5 text-sky-400" />
            एकूण ट्रिप्स: {totalTripsCount}
          </span>
        </div>

        {/* Main Net Profit Highlight */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-slate-300">
              गाडीची निव्वळ कमाई / नफा (एकूण धंदा - एकूण खर्च)
            </p>
            <p
              className={`text-3xl sm:text-4xl font-extrabold mt-1 flex items-center ${
                netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              <IndianRupee className="w-7 h-7 shrink-0" />
              {Math.abs(netProfit).toLocaleString("en-IN")}
              {netProfit < 0 && (
                <span className="text-sm font-bold ml-2 text-rose-300">
                  (तोटा)
                </span>
              )}
            </p>
          </div>

          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              netProfit >= 0
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-rose-500/20 text-rose-400"
            }`}
          >
            {netProfit >= 0 ? (
              <TrendingUp className="w-6 h-6" />
            ) : (
              <TrendingDown className="w-6 h-6" />
            )}
          </div>
        </div>

        {/* Simple Equation Bar: Dhanda - Kharch = Kamai */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
          <div className="bg-slate-950/80 border border-sky-500/30 rounded-xl p-3.5">
            <p className="text-xs font-semibold text-sky-300">
              एकूण धंदा (Total Business)
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-sky-400 mt-1">
              ₹{totalDhanda.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3.5">
            <p className="text-xs font-semibold text-amber-300">
              एकूण खर्च (गाडी + ड्रायव्हर)
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-400 mt-1">
              ₹{grandTotalExpense.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. CASH FLOW BREAKDOWN: हातात आलेले vs येणे बाकी vs प्रत्यक्ष शिल्लक  */}
      {/* =================================================================== */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
        <h3 className="text-base font-bold text-white border-b border-slate-800 pb-2.5 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-emerald-400" />
          कमाईचे विभाजन (हातात आलेले पैसे आणि उधार)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Money Received (Jama) */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-emerald-300">
                हातात आलेले पैसे (जमा)
              </p>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1.5">
              ₹{totalJamaReceived.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-emerald-200/80 mt-1">
              ग्राहकांकडून रोख / ऑनलाइन जमा
            </p>
          </div>

          {/* Pending Money (Baki / Udhar) */}
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-rose-300">
                येणे बाकी रक्कम (उधार)
              </p>
              <AlertCircle className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-extrabold text-rose-400 mt-1.5">
              ₹{totalBakiPending.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-rose-200/80 mt-1">
              ग्राहकांकडून अजून यायचे बाकी
            </p>
          </div>

          {/* Actual Cash Remaining after Expenses */}
          <div className="bg-slate-950 border border-slate-700 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-300">
              प्रत्यक्ष शिल्लक (जमा - खर्च)
            </p>
            <p
              className={`text-2xl font-extrabold mt-1.5 ${
                netCashInHand >= 0 ? "text-white" : "text-rose-400"
              }`}
            >
              {netCashInHand < 0 ? "-" : ""}₹
              {Math.abs(netCashInHand).toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              आलेल्या पैशातून खर्च वजा करून
            </p>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. COMPLETE EXPENSE BREAKDOWN (VEHICLE EXPENSE + DRIVER PAYMENT)    */}
      {/* =================================================================== */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-amber-400" />
            खर्चाचा संपूर्ण तपशील
          </h3>
          <span className="text-sm font-extrabold text-amber-400">
            एकूण: ₹{grandTotalExpense.toLocaleString("en-IN")}
          </span>
        </div>

        {/* Part A: Vehicle Expenses (Owner + Driver) */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Fuel className="w-4 h-4 text-amber-400" />
              १. गाडीचा खर्च (मालक + ड्रायव्हर दोघांचा)
            </p>
            <span className="text-base font-extrabold text-white">
              ₹{totalVehicleExpenses.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <span className="text-slate-400 block">डिझेल</span>
              <span className="font-bold text-amber-400 text-sm">
                ₹{dieselExpense.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <span className="text-slate-400 block">टोल</span>
              <span className="font-bold text-white text-sm">
                ₹{tollExpense.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <span className="text-slate-400 block">दुरुस्ती</span>
              <span className="font-bold text-white text-sm">
                ₹{repairExpense.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <span className="text-slate-400 block">इतर खर्च</span>
              <span className="font-bold text-white text-sm">
                ₹{otherVehicleExpense.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Owner vs Driver Added Expense Split */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <div className="bg-sky-500/10 border border-sky-500/25 rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="text-sky-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                मालकाने दिले:
              </span>
              <span className="font-bold text-sky-400">
                ₹{ownerAddedVehicleExpense.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="text-emerald-300 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" />
                ड्रायव्हरने दिले:
              </span>
              <span className="font-bold text-emerald-400">
                ₹{driverAddedVehicleExpense.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Part B: Driver Payments (Pagar + Bhatta + Uchal) */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-sky-300 flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-400" />
              २. ड्रायव्हर पेमेंट (खर्चात जोडलेले)
            </p>
            <span className="text-base font-extrabold text-white">
              ₹{totalDriverPaymentsExpense.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <span className="text-slate-400 block">पगार / भत्ता दिले</span>
              <span className="font-bold text-sky-400 text-sm sm:text-base mt-0.5 block">
                ₹{driverSalaryAllowancePaid.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <span className="text-slate-400 block">दिलेली उचल</span>
              <span className="font-bold text-amber-400 text-sm sm:text-base mt-0.5 block">
                ₹{driverUchalPaid.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. MONTH-WISE COMPARISON LIST (VISIBLE IN OVERALL VIEW)             */}
      {/* =================================================================== */}
      {selectedPeriod === "all" && monthlyBreakdownList.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-lg">
          <div className="border-b border-slate-800 pb-2.5">
            <h3 className="text-base font-bold text-white">
              महिनावार सारांश (तपशील पाहण्यासाठी महिन्यावर क्लिक करा)
            </h3>
          </div>

          <div className="space-y-2.5">
            {monthlyBreakdownList.map((m) => (
              <button
                key={m.monthKey}
                type="button"
                onClick={() => setSelectedPeriod(m.monthKey)}
                className="w-full text-left bg-slate-950 hover:bg-slate-800/70 border border-slate-800 hover:border-rose-500/40 rounded-xl p-4 transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm sm:text-base font-bold text-white">
                    {m.label}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {m.tripCount} ट्रिप्स
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block">धंदा</span>
                    <span className="font-bold text-sky-400">
                      ₹{m.dhanda.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">एकूण खर्च</span>
                    <span className="font-bold text-amber-400">
                      ₹{m.totalExpense.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">निव्वळ कमाई</span>
                    <span
                      className={`font-extrabold ${
                        m.netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {m.netProfit < 0 ? "-" : ""}₹
                      {Math.abs(m.netProfit).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}