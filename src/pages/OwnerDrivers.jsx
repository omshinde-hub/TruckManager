import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import {
  ArrowLeft,
  Truck,
  Calendar,
  Route,
  Fuel,
  ChevronRight,
  Phone,
  IndianRupee,
  Clock,
  FileText,
  Wallet,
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

// Safely read cached array from localStorage without crashing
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

// Safely parse ISO string or Firestore Timestamp into Date object
function parseDateValue(val) {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate();
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function getLocalDateKey(val) {
  const d = parseDateValue(val);
  if (!d) return "unknown";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMarathiDate(dateKey) {
  if (!dateKey || dateKey === "unknown") return "तारीख उपलब्ध नाही";
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return `${day} ${MARATHI_MONTHS[month - 1]} ${year}`;
}

function formatMarathiTime(val) {
  const d = parseDateValue(val);
  if (!d) return "";
  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const hour12 = hours % 12 || 12;

  let period = "सकाळी";
  if (hours >= 12 && hours < 16) period = "दुपारी";
  else if (hours >= 16 && hours < 20) period = "सायंकाळी";
  else if (hours >= 20 || hours < 4) period = "रात्री";

  return `${period} ${hour12}:${minutes}`;
}

export default function OwnerDrivers({ onBack }) {
  const [drivers, setDrivers] = useState(() =>
    readCachedArray("owner_cached_drivers")
  );
  const [trips, setTrips] = useState(() =>
    readCachedArray("owner_cached_trips")
  );
  const [expenses, setExpenses] = useState(() =>
    readCachedArray("owner_cached_expenses")
  );

  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");

  useEffect(() => {
    const unsubDrivers = onSnapshot(
      collection(db, "drivers"),
      (snap) => {
        const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setDrivers(list);
        localStorage.setItem("owner_cached_drivers", JSON.stringify(list));
      },
      (err) => console.warn("Drivers offline cache used:", err.message)
    );

    const unsubTrips = onSnapshot(
      collection(db, "trips"),
      (snap) => {
        const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setTrips(list);
        localStorage.setItem("owner_cached_trips", JSON.stringify(list));
      },
      (err) => console.warn("Trips offline cache used:", err.message)
    );

    const unsubExpenses = onSnapshot(
      collection(db, "expenses"),
      (snap) => {
        const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setExpenses(list);
        localStorage.setItem("owner_cached_expenses", JSON.stringify(list));
      },
      (err) => console.warn("Expenses offline cache used:", err.message)
    );

    return () => {
      unsubDrivers();
      unsubTrips();
      unsubExpenses();
    };
  }, []);

  // Merge logged-in drivers with any driver mobile found in trips/expenses
  const allDriversMap = new Map();
  drivers.forEach((d) => {
    if (d.mobile) {
      allDriversMap.set(d.mobile, {
        name: d.name || "ड्रायव्हर",
        mobile: d.mobile,
      });
    }
  });
  trips.forEach((t) => {
    if (t.driverMobile && !allDriversMap.has(t.driverMobile)) {
      allDriversMap.set(t.driverMobile, {
        name: t.driverName || "ड्रायव्हर",
        mobile: t.driverMobile,
      });
    }
  });
  expenses.forEach((e) => {
    if (e.driverMobile && !allDriversMap.has(e.driverMobile)) {
      allDriversMap.set(e.driverMobile, {
        name: e.driverName || "ड्रायव्हर",
        mobile: e.driverMobile,
      });
    }
  });

  const driverList = Array.from(allDriversMap.values()).map((drv) => {
    const drvTrips = trips.filter((t) => t.driverMobile === drv.mobile);
    const drvExpenses = expenses.filter((e) => e.driverMobile === drv.mobile);
    return {
      ...drv,
      totalTrips: drvTrips.length,
      totalExpensesCount: drvExpenses.length,
    };
  });

  // VIEW 1: LIST OF ALL DRIVERS
  if (!selectedDriver) {
    return (
      <section className="mt-6">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl mb-5 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          मुख्य मेनूवर जा
        </button>

        <div className="mb-4 px-1">
          <h2 className="text-xl font-bold text-white">
            ड्रायव्हर यादी आणि कामाचा तपशील
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            तारीखवार ट्रिप आणि खर्च पाहण्यासाठी ड्रायव्हरवर क्लिक करा
          </p>
        </div>

        {driverList.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-300">
              अजून कोणत्याही ड्रायव्हरने लॉगिन केलेले नाही
            </p>
            <p className="text-xs text-slate-500 mt-1">
              ड्रायव्हरने लॉगिन करून ट्रिप टाकल्यावर येथे नाव दिसेल.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {driverList.map((drv) => (
              <button
                key={drv.mobile}
                type="button"
                onClick={() => {
                  setSelectedDriver(drv);
                  setSelectedDateFilter("all");
                }}
                className="w-full text-left bg-slate-900 border border-slate-800 hover:border-sky-500/50 rounded-2xl p-5 flex items-center justify-between gap-4 transition active:scale-[0.99] cursor-pointer shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
                    <Truck className="w-7 h-7 text-sky-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{drv.name}</h3>
                    <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      +91 {drv.mobile}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                        एकूण ट्रिप: {drv.totalTrips}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/20">
                        खर्च नोंदी: {drv.totalExpensesCount}
                      </span>
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-6 h-6 text-slate-500 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  // VIEW 2: SELECTED DRIVER'S DATE-WISE SUMMARY & ENTRIES
  const driverTrips = trips
    .filter((t) => t.driverMobile === selectedDriver.mobile)
    .sort((a, b) => {
      const da = parseDateValue(a.createdAt)?.getTime() || 0;
      const dbTime = parseDateValue(b.createdAt)?.getTime() || 0;
      return dbTime - da;
    });

  const driverExpenses = expenses
    .filter((e) => e.driverMobile === selectedDriver.mobile)
    .sort((a, b) => {
      const da = parseDateValue(a.createdAt)?.getTime() || 0;
      const dbTime = parseDateValue(b.createdAt)?.getTime() || 0;
      return dbTime - da;
    });

  const overallTripsCount = driverTrips.length;
  const overallJama = driverTrips.reduce(
    (sum, t) => sum + Number(t.paidAmount ?? t.partialPaidAmount ?? 0),
    0
  );
  const overallBaki = driverTrips.reduce(
    (sum, t) => sum + Number(t.pendingAmount ?? 0),
    0
  );
  const driverPaidExpense = driverExpenses
    .filter((e) => e.paidBy === "driver")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const ownerPaidExpense = driverExpenses
    .filter((e) => e.paidBy === "owner")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const dateGroupsMap = new Map();

  const ensureDateBucket = (dateKey) => {
    if (!dateGroupsMap.has(dateKey)) {
      dateGroupsMap.set(dateKey, {
        dateKey,
        marathiDate: formatMarathiDate(dateKey),
        trips: [],
        expenses: [],
        jamaTotal: 0,
        bakiTotal: 0,
        driverExpenseTotal: 0,
        ownerExpenseTotal: 0,
      });
    }
    return dateGroupsMap.get(dateKey);
  };

  driverTrips.forEach((trip) => {
    const key = getLocalDateKey(trip.createdAt);
    const bucket = ensureDateBucket(key);
    bucket.trips.push(trip);
    bucket.jamaTotal += Number(trip.paidAmount ?? trip.partialPaidAmount ?? 0);
    bucket.bakiTotal += Number(trip.pendingAmount ?? 0);
  });

  driverExpenses.forEach((exp) => {
    const key = getLocalDateKey(exp.createdAt);
    const bucket = ensureDateBucket(key);
    bucket.expenses.push(exp);
    if (exp.paidBy === "owner") {
      bucket.ownerExpenseTotal += Number(exp.amount || 0);
    } else {
      bucket.driverExpenseTotal += Number(exp.amount || 0);
    }
  });

  const sortedDateGroups = Array.from(dateGroupsMap.values()).sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey)
  );

  const visibleDateGroups =
    selectedDateFilter === "all"
      ? sortedDateGroups
      : sortedDateGroups.filter((g) => g.dateKey === selectedDateFilter);

  return (
    <section className="mt-6 space-y-5">
      <button
        type="button"
        onClick={() => setSelectedDriver(null)}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        सर्व ड्रायव्हर यादी
      </button>

      {/* Driver Profile + Overall Summary Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center gap-3.5 border-b border-slate-800 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
            <Truck className="w-6 h-6 text-sky-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              {selectedDriver.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              मोबाईल: +91 {selectedDriver.mobile}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <p className="text-xs text-slate-400">एकूण ट्रिप</p>
            <p className="text-xl font-bold text-white mt-1">
              {overallTripsCount} ट्रिप
            </p>
          </div>

          <div className="bg-slate-950 border border-emerald-500/25 rounded-xl p-3.5">
            <p className="text-xs text-emerald-300">एकूण जमा आलेले पैसे</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">
              ₹{overallJama.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-slate-950 border border-rose-500/25 rounded-xl p-3.5">
            <p className="text-xs text-rose-300">एकूण बाकी रक्कम</p>
            <p className="text-xl font-bold text-rose-400 mt-1">
              ₹{overallBaki.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-slate-950 border border-amber-500/25 rounded-xl p-3.5">
            <p className="text-xs text-amber-300">एकूण खर्च (डिझेल/इतर)</p>
            <p className="text-xs text-slate-300 mt-1">
              ड्रायव्हरने दिले:{" "}
              <span className="font-bold text-emerald-400">
                ₹{driverPaidExpense.toLocaleString("en-IN")}
              </span>
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              मालकाने दिले:{" "}
              <span className="font-bold text-sky-400">
                ₹{ownerPaidExpense.toLocaleString("en-IN")}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Date Filter Bar */}
      {sortedDateGroups.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-sky-400" />
            तारीख निवडा (कोणत्या दिवशी किती ट्रिप झाल्या ते पहा):
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedDateFilter("all")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedDateFilter === "all"
                  ? "bg-sky-500 text-slate-950 border-sky-400"
                  : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
              }`}
            >
              सर्व तारखा ({sortedDateGroups.length})
            </button>

            {sortedDateGroups.map((group) => (
              <button
                key={group.dateKey}
                type="button"
                onClick={() => setSelectedDateFilter(group.dateKey)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  selectedDateFilter === group.dateKey
                    ? "bg-sky-500 text-slate-950 border-sky-400"
                    : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                {group.marathiDate} ({group.trips.length} ट्रिप)
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Date-Wise Cards */}
      {visibleDateGroups.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <p className="text-base font-semibold text-slate-300">
            या ड्रायव्हरच्या अजून कोणत्याही नोंदी नाहीत
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleDateGroups.map((group) => (
            <div
              key={group.dateKey}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
            >
              {/* Date Header Banner */}
              <div className="bg-slate-800/80 border-b border-slate-700/80 p-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-amber-400 shrink-0" />
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {group.marathiDate}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-emerald-500 text-slate-950 text-xs sm:text-sm font-extrabold px-3 py-1 rounded-full">
                    एकूण ट्रिप: {group.trips.length}
                  </span>
                  {group.expenses.length > 0 && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold px-2.5 py-1 rounded-full">
                      खर्च: {group.expenses.length}
                    </span>
                  )}
                </div>
              </div>

              {/* Daily Quick Totals Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-800 bg-slate-950/60 border-b border-slate-800 text-center py-2.5 px-2">
                <div>
                  <p className="text-[11px] text-slate-400">दिवसाची जमा</p>
                  <p className="text-sm font-bold text-emerald-400">
                    ₹{group.jamaTotal.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">दिवसाची बाकी</p>
                  <p className="text-sm font-bold text-rose-400">
                    ₹{group.bakiTotal.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">दिवसाचा खर्च</p>
                  <p className="text-sm font-bold text-amber-400">
                    ₹
                    {(
                      group.driverExpenseTotal + group.ownerExpenseTotal
                    ).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Entries List for This Date */}
              <div className="p-4 space-y-3">
                {group.trips.map((trip, idx) => {
                  const status = trip.paymentStatus;
                  const paidAmt = Number(
                    trip.paidAmount ?? trip.partialPaidAmount ?? 0
                  );
                  const pendingAmt = Number(trip.pendingAmount ?? 0);

                  let badgeStyle =
                    "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
                  let badgeLabel = `जमा • ₹${paidAmt.toLocaleString("en-IN")}`;

                  if (status === "baki") {
                    badgeStyle =
                      "bg-rose-500/15 text-rose-400 border-rose-500/30";
                    badgeLabel = `बाकी • ₹${pendingAmt.toLocaleString("en-IN")}`;
                  } else if (status === "nimbaki") {
                    badgeStyle =
                      "bg-amber-500/15 text-amber-300 border-amber-500/30";
                    badgeLabel = `निमबाकी • ₹${paidAmt.toLocaleString(
                      "en-IN"
                    )} दिले`;
                  }

                  return (
                    <div
                      key={trip.id || idx}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Route className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <p className="text-sm sm:text-base font-bold text-white">
                              {trip.customerName}
                            </p>
                            <p className="text-xs text-slate-400">
                              मोबाईल: {trip.customerMobile}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${badgeStyle}`}
                        >
                          {badgeLabel}
                        </span>
                      </div>

                      {trip.extraInfo && (
                        <p className="text-xs text-slate-300 bg-slate-900/90 rounded-lg px-3 py-2 flex items-start gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{trip.extraInfo}</span>
                        </p>
                      )}

                      <div className="flex items-center justify-end text-[11px] text-slate-500 gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatMarathiTime(trip.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}

                {group.expenses.map((exp, idx) => {
                  const isOwner = exp.paidBy === "owner";
                  return (
                    <div
                      key={exp.id || `exp-${idx}`}
                      className="bg-slate-950 border border-amber-500/25 rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Fuel className="w-4 h-4 text-amber-400 shrink-0" />
                          <div>
                            <p className="text-sm font-bold text-amber-200">
                              खर्च: {exp.category}
                            </p>
                            <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                              <Wallet className="w-3.5 h-3.5 text-slate-400" />
                              पैसे दिले:{" "}
                              <span
                                className={`font-bold ${
                                  isOwner ? "text-sky-400" : "text-emerald-400"
                                }`}
                              >
                                {isOwner ? "मालक (Owner)" : "ड्रायव्हर (Driver)"}
                              </span>
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-0.5 shrink-0">
                          <IndianRupee className="w-3 h-3" />
                          {Number(exp.amount || 0).toLocaleString("en-IN")}
                        </span>
                      </div>

                      {exp.details && (
                        <p className="text-xs text-slate-300 bg-slate-900/90 rounded-lg px-3 py-2 flex items-start gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{exp.details}</span>
                        </p>
                      )}

                      <div className="flex items-center justify-end text-[11px] text-slate-500 gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatMarathiTime(exp.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}