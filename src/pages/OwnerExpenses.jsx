
// import { useState, useEffect, useRef } from "react";
// import { collection, addDoc, onSnapshot } from "firebase/firestore";
// import { db } from "../firebase";
// import {
//   ArrowLeft,
//   PlusCircle,
//   Truck,
//   Fuel,
//   Wallet,
//   IndianRupee,
//   Clock,
//   FileText,
//   ShieldCheck,
//   CheckCircle2,
//   Mic,
//   X,
//   Calendar,
//   User,
//   Phone,
//   Receipt,
// } from "lucide-react";

// const MARATHI_MONTHS = [
//   "जानेवारी",
//   "फेब्रुवारी",
//   "मार्च",
//   "एप्रिल",
//   "मे",
//   "जून",
//   "जुलै",
//   "ऑगस्ट",
//   "सप्टेंबर",
//   "ऑक्टोबर",
//   "नोव्हेंबर",
//   "डिसेंबर",
// ];

// function readCachedArray(key) {
//   try {
//     const raw = localStorage.getItem(key);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed : [];
//   } catch (e) {
//     return [];
//   }
// }

// function parseDateValue(val) {
//   if (!val) return null;
//   if (typeof val?.toDate === "function") return val.toDate();
//   const d = new Date(val);
//   return isNaN(d.getTime()) ? null : d;
// }

// function getTodayDateInput() {
//   const now = new Date();
//   const y = now.getFullYear();
//   const m = String(now.getMonth() + 1).padStart(2, "0");
//   const d = String(now.getDate()).padStart(2, "0");
//   return `${y}-${m}-${d}`;
// }

// function getMonthKey(val) {
//   const d = parseDateValue(val);
//   if (!d) return "unknown";
//   const y = d.getFullYear();
//   const m = String(d.getMonth() + 1).padStart(2, "0");
//   return `${y}-${m}`;
// }

// function formatMarathiMonth(monthKey) {
//   if (!monthKey || monthKey === "unknown") return "इतर तारीख";
//   const [y, m] = monthKey.split("-").map(Number);
//   if (!y || !m) return monthKey;
//   return `${MARATHI_MONTHS[m - 1]} ${y}`;
// }

// function formatMarathiDateOnly(val) {
//   const d = parseDateValue(val);
//   if (!d) return "तारीख उपलब्ध नाही";
//   return `${d.getDate()} ${MARATHI_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
// }

// function formatMarathiDateTime(val) {
//   const d = parseDateValue(val);
//   if (!d) return "तारीख उपलब्ध नाही";
//   const datePart = `${d.getDate()} ${
//     MARATHI_MONTHS[d.getMonth()]
//   } ${d.getFullYear()}`;

//   const hours = d.getHours();
//   const minutes = String(d.getMinutes()).padStart(2, "0");
//   const hour12 = hours % 12 || 12;

//   let period = "सकाळी";
//   if (hours >= 12 && hours < 16) period = "दुपारी";
//   else if (hours >= 16 && hours < 20) period = "सायंकाळी";
//   else if (hours >= 20 || hours < 4) period = "रात्री";

//   return `${datePart} • ${period} ${hour12}:${minutes}`;
// }

// // Reusable Voice-to-Text Mic Button
// function VoiceMicButton({
//   fieldId,
//   activeMicField,
//   setActiveMicField,
//   onTranscript,
//   isNumeric = false,
//   onError,
// }) {
//   const recognitionRef = useRef(null);
//   const isListening = activeMicField === fieldId;

//   useEffect(() => {
//     return () => {
//       if (recognitionRef.current) {
//         try {
//           recognitionRef.current.stop();
//         } catch (e) {
//           // Ignore
//         }
//       }
//     };
//   }, []);

//   const handleMicClick = () => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       onError("तुमच्या मोबाईल ब्राउझरमध्ये व्हॉइस टायपिंग सपोर्ट नाही.");
//       return;
//     }

//     if (isListening && recognitionRef.current) {
//       try {
//         recognitionRef.current.stop();
//       } catch (e) {
//         // Ignore
//       }
//       setActiveMicField(null);
//       return;
//     }

//     onError("");
//     const recognition = new SpeechRecognition();
//     recognition.lang = "mr-IN";
//     recognition.interimResults = false;
//     recognition.maxAlternatives = 1;

//     recognition.onstart = () => setActiveMicField(fieldId);
//     recognition.onresult = (event) => {
//       const spokenText = event.results[0][0].transcript || "";
//       if (isNumeric) {
//         const digitsOnly = spokenText.replace(/\D/g, "");
//         if (digitsOnly) {
//           onTranscript(digitsOnly);
//         } else {
//           onError("आवाजातून रक्कम समजली नाही, कृपया पुन्हा बोला.");
//         }
//       } else {
//         onTranscript(spokenText.trim());
//       }
//     };
//     recognition.onerror = () => setActiveMicField(null);
//     recognition.onend = () => setActiveMicField(null);

//     recognitionRef.current = recognition;
//     try {
//       recognition.start();
//     } catch (e) {
//       setActiveMicField(null);
//     }
//   };

//   return (
//     <button
//       type="button"
//       onClick={handleMicClick}
//       title="बोलून टाईप करा"
//       className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
//         isListening
//           ? "bg-red-500 text-white animate-pulse"
//           : "bg-slate-800 hover:bg-slate-700 text-amber-400"
//       }`}
//     >
//       <Mic className="w-4 h-4" />
//     </button>
//   );
// }

// export default function OwnerExpenses({ user, onBack }) {
//   // 3 Sorted Tabs: "add-expense" | "driver-payments" | "all-expenses"
//   const [activeTab, setActiveTab] = useState("add-expense");
//   const [activeMicField, setActiveMicField] = useState(null);

//   // Firestore + LocalStorage cached collections
//   const [expenses, setExpenses] = useState(() =>
//     readCachedArray("owner_cached_expenses")
//   );
//   const [driverPayments, setDriverPayments] = useState(() =>
//     readCachedArray("owner_cached_driver_payments")
//   );
//   const [drivers, setDrivers] = useState(() =>
//     readCachedArray("owner_cached_drivers")
//   );
//   const [trips, setTrips] = useState(() =>
//     readCachedArray("owner_cached_trips")
//   );

//   // Shared Month Filter (defaults to current month YYYY-MM)
//   const currentMonthKey = getMonthKey(new Date().toISOString());
//   const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

//   // Feedback alerts
//   const [errorMsg, setErrorMsg] = useState("");
//   const [successMsg, setSuccessMsg] = useState("");

//   // TAB 1 STATE: Add Vehicle/Trip Expense
//   const [expCategory, setExpCategory] = useState("डिझेल");
//   const [expAmount, setExpAmount] = useState("");
//   const [expPaidBy, setExpPaidBy] = useState("owner"); // "owner" | "driver"
//   const [expDriverMobile, setExpDriverMobile] = useState("");
//   const [expDetails, setExpDetails] = useState("");

//   // TAB 2 STATE: Add Driver Payment / Salary
//   const [payDriverMode, setPayDriverMode] = useState("existing"); // "existing" | "new"
//   const [selectedDriverKey, setSelectedDriverKey] = useState("");
//   const [newDriverName, setNewDriverName] = useState("");
//   const [newDriverMobile, setNewDriverMobile] = useState("");
//   const [payAmount, setPayAmount] = useState("");
//   const [payDate, setPayDate] = useState(getTodayDateInput);
//   const [payType, setPayType] = useState("पगार");
//   const [payNote, setPayNote] = useState("");

//   // TAB 3 STATE: Category/Payer Sub-filter
//   const [detailFilter, setDetailFilter] = useState("all");

//   // Real-time Firestore listeners
//   useEffect(() => {
//     const unsubExp = onSnapshot(
//       collection(db, "expenses"),
//       (snap) => {
//         const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setExpenses(list);
//         localStorage.setItem("owner_cached_expenses", JSON.stringify(list));
//       },
//       (err) => console.warn("Expenses offline cache used:", err.message)
//     );

//     const unsubPay = onSnapshot(
//       collection(db, "driver_payments"),
//       (snap) => {
//         const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setDriverPayments(list);
//         localStorage.setItem(
//           "owner_cached_driver_payments",
//           JSON.stringify(list)
//         );
//       },
//       (err) => console.warn("Driver payments offline cache used:", err.message)
//     );

//     const unsubDrivers = onSnapshot(
//       collection(db, "drivers"),
//       (snap) => {
//         const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setDrivers(list);
//         localStorage.setItem("owner_cached_drivers", JSON.stringify(list));
//       },
//       (err) => console.warn("Drivers offline cache used:", err.message)
//     );

//     const unsubTrips = onSnapshot(
//       collection(db, "trips"),
//       (snap) => {
//         const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setTrips(list);
//         localStorage.setItem("owner_cached_trips", JSON.stringify(list));
//       },
//       (err) => console.warn("Trips offline cache used:", err.message)
//     );

//     return () => {
//       unsubExp();
//       unsubPay();
//       unsubDrivers();
//       unsubTrips();
//     };
//   }, []);

//   // Build deduplicated list of ALL drivers (from drivers, trips, expenses, driverPayments)
//   const knownDriversMap = new Map();
//   const registerDriver = (name, mobile) => {
//     const cleanMobile = (mobile || "").replace(/\D/g, "");
//     const cleanName = (name || "").replace(/\s*\(मालक\)\s*/g, "").trim();
//     if (!cleanName && !cleanMobile) return;
//     // Skip owner entry
//     if (cleanMobile && cleanMobile === (user?.mobile || "").replace(/\D/g, "")) {
//       return;
//     }
//     const key = cleanMobile || cleanName.toLowerCase();
//     if (!knownDriversMap.has(key)) {
//       knownDriversMap.set(key, {
//         key,
//         name: cleanName || "ड्रायव्हर",
//         mobile: cleanMobile,
//       });
//     }
//   };

//   drivers.forEach((d) => registerDriver(d.name, d.mobile));
//   trips.forEach((t) => registerDriver(t.driverName, t.driverMobile));
//   expenses.forEach((e) => registerDriver(e.driverName, e.driverMobile));
//   driverPayments.forEach((p) => registerDriver(p.driverName, p.driverMobile));

//   const knownDriversList = Array.from(knownDriversMap.values());

//   // Set default selected driver when drivers load
//   useEffect(() => {
//     if (knownDriversList.length > 0 && !selectedDriverKey) {
//       setSelectedDriverKey(knownDriversList[0].key);
//       setPayDriverMode("existing");
//     } else if (knownDriversList.length === 0) {
//       setPayDriverMode("new");
//     }
//   }, [knownDriversList.length]);

//   // Build available Months list across expenses & driverPayments
//   const monthKeysSet = new Set([currentMonthKey]);
//   expenses.forEach((e) => {
//     const mk = getMonthKey(e.createdAt);
//     if (mk !== "unknown") monthKeysSet.add(mk);
//   });
//   driverPayments.forEach((p) => {
//     const mk = getMonthKey(p.paymentDate || p.createdAt);
//     if (mk !== "unknown") monthKeysSet.add(mk);
//   });
//   const availableMonths = Array.from(monthKeysSet).sort((a, b) =>
//     b.localeCompare(a)
//   );

//   // ===========================================================================
//   // HANDLER 1: SAVE VEHICLE / TRIP EXPENSE (TAB 1)
//   // ===========================================================================
//   const handleSaveExpense = (e) => {
//     e.preventDefault();
//     setErrorMsg("");
//     setSuccessMsg("");

//     const numericAmt = Number(expAmount);
//     if (!expAmount || numericAmt <= 0) {
//       setErrorMsg("कृपया खर्चाची योग्य रक्कम टाका.");
//       return;
//     }

//     let recordedByName = `${user?.name || "मालक"} (मालक)`;
//     let recordedByMobile = user?.mobile || "";

//     if (expPaidBy === "driver" && expDriverMobile) {
//       const matchedDrv = knownDriversList.find(
//         (d) => d.key === expDriverMobile
//       );
//       if (matchedDrv) {
//         recordedByName = matchedDrv.name;
//         recordedByMobile = matchedDrv.mobile;
//       }
//     }

//     const payload = {
//       category: expCategory,
//       amount: numericAmt,
//       paidBy: expPaidBy, // "owner" | "driver"
//       driverName: recordedByName,
//       driverMobile: recordedByMobile,
//       details: expDetails.trim(),
//       createdAt: new Date().toISOString(),
//     };

//     addDoc(collection(db, "expenses"), payload).catch((err) =>
//       console.warn("Expense sync queued:", err)
//     );

//     const nextList = [{ id: `local-${Date.now()}`, ...payload }, ...expenses];
//     setExpenses(nextList);
//     localStorage.setItem("owner_cached_expenses", JSON.stringify(nextList));

//     setExpCategory("डिझेल");
//     setExpAmount("");
//     setExpPaidBy("owner");
//     setExpDetails("");
//     setSelectedMonth(currentMonthKey);
//     setSuccessMsg(
//       `₹${numericAmt.toLocaleString("en-IN")} (${expCategory}) खर्च जतन झाला!`
//     );
//   };

//   // ===========================================================================
//   // HANDLER 2: SAVE DRIVER PAYMENT / SALARY (TAB 2)
//   // ===========================================================================
//   const handleSaveDriverPayment = (e) => {
//     e.preventDefault();
//     setErrorMsg("");
//     setSuccessMsg("");

//     let targetName = "";
//     let targetMobile = "";

//     if (payDriverMode === "existing" && knownDriversList.length > 0) {
//       const found = knownDriversList.find((d) => d.key === selectedDriverKey);
//       if (!found) {
//         setErrorMsg("कृपया ड्रायव्हर निवडा.");
//         return;
//       }
//       targetName = found.name;
//       targetMobile = found.mobile;
//     } else {
//       if (!newDriverName.trim()) {
//         setErrorMsg("कृपया ड्रायव्हरचे नाव टाका.");
//         return;
//       }
//       targetName = newDriverName.trim();
//       targetMobile = newDriverMobile.replace(/\D/g, "");
//     }

//     const numericAmt = Number(payAmount);
//     if (!payAmount || numericAmt <= 0) {
//       setErrorMsg("कृपया ड्रायव्हरला दिलेली योग्य रक्कम टाका.");
//       return;
//     }

//     if (!payDate) {
//       setErrorMsg("कृपया तारीख निवडा.");
//       return;
//     }

//     const payload = {
//       driverName: targetName,
//       driverMobile: targetMobile,
//       amount: numericAmt,
//       paymentDate: payDate, // YYYY-MM-DD
//       paymentType: payType, // "पगार" | "उचल" | "भत्ता"
//       note: payNote.trim(),
//       paidByOwner: user?.name || "मालक",
//       createdAt: new Date().toISOString(),
//     };

//     addDoc(collection(db, "driver_payments"), payload).catch((err) =>
//       console.warn("Driver payment sync queued:", err)
//     );

//     const nextPayments = [
//       { id: `local-pay-${Date.now()}`, ...payload },
//       ...driverPayments,
//     ];
//     setDriverPayments(nextPayments);
//     localStorage.setItem(
//       "owner_cached_driver_payments",
//       JSON.stringify(nextPayments)
//     );

//     setPayAmount("");
//     setPayNote("");
//     setNewDriverName("");
//     setNewDriverMobile("");
//     setSelectedMonth(getMonthKey(payDate));
//     setSuccessMsg(
//       `${targetName} यांना ₹${numericAmt.toLocaleString(
//         "en-IN"
//       )} पेमेंट नोंदवले गेले!`
//     );
//   };

//   // ===========================================================================
//   // FILTERED MONTHLY DATA FOR TAB 2 & TAB 3
//   // ===========================================================================
//   const monthlyExpenses = expenses
//     .filter((item) => {
//       if (selectedMonth === "all") return true;
//       return getMonthKey(item.createdAt) === selectedMonth;
//     })
//     .sort((a, b) => {
//       const da = parseDateValue(a.createdAt)?.getTime() || 0;
//       const dbTime = parseDateValue(b.createdAt)?.getTime() || 0;
//       return dbTime - da;
//     });

//   const monthlyDriverPayments = driverPayments
//     .filter((item) => {
//       if (selectedMonth === "all") return true;
//       return getMonthKey(item.paymentDate || item.createdAt) === selectedMonth;
//     })
//     .sort((a, b) => {
//       const da = parseDateValue(a.paymentDate || a.createdAt)?.getTime() || 0;
//       const dbTime =
//         parseDateValue(b.paymentDate || b.createdAt)?.getTime() || 0;
//       return dbTime - da;
//     });

//   // Group Driver Payments by Driver (supporting multiple drivers)
//   const driverPaymentGroupsMap = new Map();
//   monthlyDriverPayments.forEach((p) => {
//     const key = p.driverMobile || (p.driverName || "ड्रायव्हर").toLowerCase();
//     if (!driverPaymentGroupsMap.has(key)) {
//       driverPaymentGroupsMap.set(key, {
//         key,
//         name: p.driverName || "ड्रायव्हर",
//         mobile: p.driverMobile || "",
//         totalGiven: 0,
//         records: [],
//       });
//     }
//     const grp = driverPaymentGroupsMap.get(key);
//     grp.totalGiven += Number(p.amount || 0);
//     grp.records.push(p);
//   });
//   const groupedDriverPayments = Array.from(driverPaymentGroupsMap.values());

//   // Category-wise monthly totals for Tab 3
//   const sumByCategory = (catName) =>
//     monthlyExpenses
//       .filter((e) => e.category === catName)
//       .reduce((sum, e) => sum + Number(e.amount || 0), 0);

//   const dieselTotal = sumByCategory("डिझेल");
//   const tollTotal = sumByCategory("टोल");
//   const repairTotal = sumByCategory("दुरुस्ती / पंक्चर");
//   const otherTotal = sumByCategory("इतर खर्च");

//   const vehicleExpensesTotal =
//     dieselTotal + tollTotal + repairTotal + otherTotal;

//   const driverPaymentsTotal = monthlyDriverPayments.reduce(
//     (sum, p) => sum + Number(p.amount || 0),
//     0
//   );

//   const grandMonthlyTotal = vehicleExpensesTotal + driverPaymentsTotal;

//   const ownerPaidVehicleExp = monthlyExpenses
//     .filter((e) => e.paidBy === "owner")
//     .reduce((sum, e) => sum + Number(e.amount || 0), 0);

//   const driverPaidVehicleExp = monthlyExpenses
//     .filter((e) => e.paidBy === "driver")
//     .reduce((sum, e) => sum + Number(e.amount || 0), 0);

//   // List filter inside Tab 3
//   const visibleExpenseItems = monthlyExpenses.filter((item) => {
//     if (detailFilter === "all") return true;
//     if (detailFilter === "owner") return item.paidBy === "owner";
//     if (detailFilter === "driver") return item.paidBy === "driver";
//     return item.category === detailFilter;
//   });

//   const expenseCategories = ["डिझेल", "टोल", "दुरुस्ती / पंक्चर", "इतर खर्च"];
//   const paymentTypes = ["पगार", "उचल", "भत्ता"];

//   return (
//     <section className="mt-6 space-y-5">
//       {/* Back Button */}
//       <button
//         type="button"
//         onClick={onBack}
//         className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
//       >
//         <ArrowLeft className="w-4 h-4" />
//         मुख्य मेनूवर जा
//       </button>

//       {/* Page Header */}
//       <div className="px-1">
//         <h2 className="text-xl font-bold text-white">
//           खर्च आणि ड्रायव्हर पेमेंट व्यवस्थापन
//         </h2>
//         <p className="text-sm text-slate-400 mt-0.5">
//           खर्च नोंदवा, ड्रायव्हरचे पैसे लिहा आणि महिनावार संपूर्ण हिशोब पहा
//         </p>
//       </div>

//       {/* =================================================================== */}
//       {/* 3 SORTED TABS IN EXACT ORDER                                        */}
//       {/* =================================================================== */}
//       <div className="grid grid-cols-3 gap-2 sm:gap-3">
//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("add-expense");
//             setErrorMsg("");
//             setSuccessMsg("");
//           }}
//           className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "add-expense"
//               ? "bg-amber-500 text-slate-950 border-amber-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <PlusCircle className="w-4 h-4 shrink-0" />
//           <span>खर्च नोंदवा</span>
//         </button>

//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("driver-payments");
//             setErrorMsg("");
//             setSuccessMsg("");
//           }}
//           className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "driver-payments"
//               ? "bg-sky-500 text-slate-950 border-sky-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <Truck className="w-4 h-4 shrink-0" />
//           <span>ड्रायव्हर पेमेंट</span>
//         </button>

//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("all-expenses");
//             setErrorMsg("");
//             setSuccessMsg("");
//           }}
//           className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "all-expenses"
//               ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <Receipt className="w-4 h-4 shrink-0" />
//           <span>सगळा खर्चाचा तपशील</span>
//         </button>
//       </div>

//       {/* Voice Mic Active Banner */}
//       {activeMicField && (
//         <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
//           <Mic className="w-4 h-4 text-red-400" />
//           <span>माईक चालू आहे... कृपया स्पष्ट बोला</span>
//         </div>
//       )}

//       {/* Alerts */}
//       {errorMsg && (
//         <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm font-medium">
//           {errorMsg}
//         </div>
//       )}

//       {successMsg && (
//         <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-sm font-medium flex items-center justify-between gap-2">
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="w-5 h-5 shrink-0" />
//             <span>{successMsg}</span>
//           </div>
//           <button
//             type="button"
//             onClick={() => setSuccessMsg("")}
//             className="text-emerald-300 hover:text-white cursor-pointer"
//           >
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* =================================================================== */}
//       {/* TAB 1: खर्च नोंदवा (ADD EXPENSE FORM)                                 */}
//       {/* =================================================================== */}
//       {activeTab === "add-expense" && (
//         <form
//           onSubmit={handleSaveExpense}
//           className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
//         >
//           <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//             <h3 className="text-lg font-bold text-white">
//               नवीन खर्च नोंदवा
//             </h3>
//             <span className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
//               माईकने बोलून भरा
//             </span>
//           </div>

//           {/* Category Selection */}
//           <div>
//             <label className="block text-sm font-medium text-slate-200 mb-2">
//               खर्चाचा प्रकार निवडा
//             </label>
//             <div className="grid grid-cols-2 gap-2.5">
//               {expenseCategories.map((cat) => (
//                 <button
//                   key={cat}
//                   type="button"
//                   onClick={() => setExpCategory(cat)}
//                   className={`py-3 px-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     expCategory === cat
//                       ? "bg-amber-500 text-slate-950 border-amber-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   {cat}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* Expense Amount + Voice Mic */}
//           <div>
//             <label className="block text-sm font-medium text-slate-200 mb-1.5">
//               खर्चाची रक्कम (₹)
//             </label>
//             <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-amber-500">
//               <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
//               <input
//                 type="number"
//                 min="1"
//                 placeholder="रक्कम टाका किंवा बोला (उदा. 2500)"
//                 value={expAmount}
//                 onChange={(e) => setExpAmount(e.target.value)}
//                 className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
//               />
//               <VoiceMicButton
//                 fieldId="tab1ExpAmt"
//                 activeMicField={activeMicField}
//                 setActiveMicField={setActiveMicField}
//                 isNumeric={true}
//                 onError={setErrorMsg}
//                 onTranscript={(digits) => setExpAmount(digits)}
//               />
//             </div>
//           </div>

//           {/* Paid By: Owner vs Driver */}
//           <div>
//             <label className="block text-sm font-medium text-slate-200 mb-2 flex items-center gap-1.5">
//               <Wallet className="w-4 h-4 text-amber-400" />
//               पैसे कोणी दिले?
//             </label>
//             <div className="grid grid-cols-2 gap-3">
//               <button
//                 type="button"
//                 onClick={() => setExpPaidBy("owner")}
//                 className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                   expPaidBy === "owner"
//                     ? "bg-sky-500 text-slate-950 border-sky-400"
//                     : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                 }`}
//               >
//                 मालक (Owner)
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setExpPaidBy("driver")}
//                 className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                   expPaidBy === "driver"
//                     ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                     : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                 }`}
//               >
//                 ड्रायव्हर (Driver)
//               </button>
//             </div>
//           </div>

//           {/* Optional Driver Selector if Paid By Driver & Multiple Drivers Exist */}
//           {expPaidBy === "driver" && knownDriversList.length > 0 && (
//             <div>
//               <label className="block text-xs font-medium text-slate-300 mb-1.5">
//                 कोणत्या ड्रायव्हरने पैसे दिले? (ऐच्छिक)
//               </label>
//               <div className="flex flex-wrap gap-2">
//                 {knownDriversList.map((drv) => (
//                   <button
//                     key={drv.key}
//                     type="button"
//                     onClick={() =>
//                       setExpDriverMobile(
//                         expDriverMobile === drv.key ? "" : drv.key
//                       )
//                     }
//                     className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                       expDriverMobile === drv.key
//                         ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                         : "bg-slate-950 text-slate-300 border-slate-800"
//                     }`}
//                   >
//                     {drv.name}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Extra Info + Voice Mic */}
//           <div>
//             <label className="block text-sm font-medium text-slate-200 mb-1.5">
//               अजून माहिती (ऐच्छिक)
//             </label>
//             <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-amber-500">
//               <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
//               <textarea
//                 rows={2}
//                 placeholder="पंपाचे नाव, किती लिटर डिझेल किंवा इतर माहिती बोला"
//                 value={expDetails}
//                 onChange={(e) => setExpDetails(e.target.value)}
//                 className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//               />
//               <VoiceMicButton
//                 fieldId="tab1ExpDetails"
//                 activeMicField={activeMicField}
//                 setActiveMicField={setActiveMicField}
//                 onError={setErrorMsg}
//                 onTranscript={(text) =>
//                   setExpDetails((prev) => (prev ? `${prev} ${text}` : text))
//                 }
//               />
//             </div>
//           </div>

//           <button
//             type="submit"
//             className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer"
//           >
//             खर्च जतन करा
//           </button>
//         </form>
//       )}

//       {/* =================================================================== */}
//       {/* TAB 2: ड्रायव्हर पेमेंट (MULTIPLE DRIVERS SALARY / PAYMENTS + DATE)   */}
//       {/* =================================================================== */}
//       {activeTab === "driver-payments" && (
//         <div className="space-y-5">
//           {/* Add Driver Payment Form */}
//           <form
//             onSubmit={handleSaveDriverPayment}
//             className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
//           >
//             <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//               <h3 className="text-lg font-bold text-white">
//                 ड्रायव्हरला दिलेले पैसे नोंदवा
//               </h3>
//               <span className="text-[11px] text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-full">
//                 अनेक ड्रायव्हर सपोर्ट
//               </span>
//             </div>

//             {/* Select Existing Driver OR Add New Driver Name */}
//             <div>
//               <div className="flex items-center justify-between mb-2">
//                 <label className="text-sm font-medium text-slate-200">
//                   ड्रायव्हर निवडा
//                 </label>
//                 {knownDriversList.length > 0 && (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setPayDriverMode(
//                         payDriverMode === "existing" ? "new" : "existing"
//                       )
//                     }
//                     className="text-xs font-bold text-sky-400 hover:text-sky-300 underline cursor-pointer"
//                   >
//                     {payDriverMode === "existing"
//                       ? "+ नवीन ड्रायव्हर नाव टाका"
//                       : "यादीतून ड्रायव्हर निवडा"}
//                   </button>
//                 )}
//               </div>

//               {payDriverMode === "existing" && knownDriversList.length > 0 ? (
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
//                   {knownDriversList.map((drv) => (
//                     <button
//                       key={drv.key}
//                       type="button"
//                       onClick={() => setSelectedDriverKey(drv.key)}
//                       className={`p-3 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
//                         selectedDriverKey === drv.key
//                           ? "bg-sky-500/20 border-sky-400 text-white"
//                           : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
//                       }`}
//                     >
//                       <div
//                         className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
//                           selectedDriverKey === drv.key
//                             ? "bg-sky-500 text-slate-950"
//                             : "bg-slate-800 text-slate-400"
//                         }`}
//                       >
//                         <User className="w-4 h-4" />
//                       </div>
//                       <div className="min-w-0">
//                         <p className="text-sm font-bold truncate">{drv.name}</p>
//                         {drv.mobile && (
//                           <p className="text-[11px] text-slate-400">
//                             +91 {drv.mobile}
//                           </p>
//                         )}
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="space-y-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5">
//                   <div>
//                     <label className="block text-xs font-medium text-slate-300 mb-1">
//                       ड्रायव्हरचे नाव *
//                     </label>
//                     <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
//                       <User className="w-4 h-4 text-slate-400 shrink-0" />
//                       <input
//                         type="text"
//                         placeholder="ड्रायव्हरचे पूर्ण नाव टाका किंवा बोला"
//                         value={newDriverName}
//                         onChange={(e) => setNewDriverName(e.target.value)}
//                         className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                       />
//                       <VoiceMicButton
//                         fieldId="newDrvName"
//                         activeMicField={activeMicField}
//                         setActiveMicField={setActiveMicField}
//                         onError={setErrorMsg}
//                         onTranscript={(text) => setNewDriverName(text)}
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-xs font-medium text-slate-300 mb-1">
//                       मोबाईल नंबर (ऐच्छिक)
//                     </label>
//                     <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
//                       <Phone className="w-4 h-4 text-slate-400 shrink-0" />
//                       <input
//                         type="tel"
//                         maxLength={10}
//                         placeholder="१० अंकी मोबाईल नंबर"
//                         value={newDriverMobile}
//                         onChange={(e) =>
//                           setNewDriverMobile(e.target.value.replace(/\D/g, ""))
//                         }
//                         className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Amount Given + Date Row */}
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                   किती पैसे दिले? (₹) *
//                 </label>
//                 <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
//                   <IndianRupee className="w-4 h-4 text-sky-400 shrink-0" />
//                   <input
//                     type="number"
//                     min="1"
//                     placeholder="रक्कम टाका"
//                     value={payAmount}
//                     onChange={(e) => setPayAmount(e.target.value)}
//                     className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
//                   />
//                   <VoiceMicButton
//                     fieldId="drvPayAmt"
//                     activeMicField={activeMicField}
//                     setActiveMicField={setActiveMicField}
//                     isNumeric={true}
//                     onError={setErrorMsg}
//                     onTranscript={(digits) => setPayAmount(digits)}
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                   तारीख निवडा *
//                 </label>
//                 <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-sky-400">
//                   <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
//                   <input
//                     type="date"
//                     value={payDate}
//                     onChange={(e) => setPayDate(e.target.value)}
//                     className="w-full bg-transparent text-sm text-white focus:outline-none"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Payment Type: पगार / उचल / भत्ता */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-2">
//                 कशासाठी पैसे दिले?
//               </label>
//               <div className="grid grid-cols-3 gap-2.5">
//                 {paymentTypes.map((pt) => (
//                   <button
//                     key={pt}
//                     type="button"
//                     onClick={() => setPayType(pt)}
//                     className={`py-2.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                       payType === pt
//                         ? "bg-sky-500 text-slate-950 border-sky-400"
//                         : "bg-slate-950 text-slate-300 border-slate-800"
//                     }`}
//                   >
//                     {pt}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* Note + Mic */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                 टीप (ऐच्छिक)
//               </label>
//               <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
//                 <FileText className="w-4 h-4 text-slate-400 shrink-0" />
//                 <input
//                   type="text"
//                   placeholder="उदा. रोख दिले / PhonePe / आठवड्याचा खर्च"
//                   value={payNote}
//                   onChange={(e) => setPayNote(e.target.value)}
//                   className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <VoiceMicButton
//                   fieldId="drvPayNote"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   onError={setErrorMsg}
//                   onTranscript={(text) => setPayNote(text)}
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer"
//             >
//               ड्रायव्हर पेमेंट जतन करा
//             </button>
//           </form>

//           {/* Month Filter Strip for Driver Payments */}
//           <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
//             <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
//               <Calendar className="w-4 h-4 text-sky-400" />
//               महिना निवडा (ड्रायव्हर पेमेंट हिशोब):
//             </p>
//             <div className="flex flex-wrap gap-2">
//               {availableMonths.map((mk) => (
//                 <button
//                   key={mk}
//                   type="button"
//                   onClick={() => setSelectedMonth(mk)}
//                   className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                     selectedMonth === mk
//                       ? "bg-sky-500 text-slate-950 border-sky-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800"
//                   }`}
//                 >
//                   {formatMarathiMonth(mk)}
//                 </button>
//               ))}
//               <button
//                 type="button"
//                 onClick={() => setSelectedMonth("all")}
//                 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                   selectedMonth === "all"
//                     ? "bg-sky-500 text-slate-950 border-sky-400"
//                     : "bg-slate-950 text-slate-300 border-slate-800"
//                 }`}
//               >
//                 सर्व महिने
//               </button>
//             </div>
//           </div>

//           {/* Driver-wise Payment Cards (Multiple Drivers Separated Cleanly) */}
//           {groupedDriverPayments.length === 0 ? (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
//               <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
//               <p className="text-base font-semibold text-slate-300">
//                 या महिन्यात ड्रायव्हर पेमेंटची नोंद नाही
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {groupedDriverPayments.map((grp) => (
//                 <div
//                   key={grp.key}
//                   className="bg-slate-900 border border-sky-500/30 rounded-2xl overflow-hidden shadow-lg"
//                 >
//                   {/* Driver Header with Total Paid */}
//                   <div className="bg-sky-500/10 border-b border-sky-500/20 p-4 flex items-center justify-between gap-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-11 h-11 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
//                         <User className="w-6 h-6 text-sky-400" />
//                       </div>
//                       <div>
//                         <h4 className="text-base sm:text-lg font-bold text-white">
//                           {grp.name}
//                         </h4>
//                         {grp.mobile && (
//                           <p className="text-xs text-slate-400">
//                             +91 {grp.mobile}
//                           </p>
//                         )}
//                       </div>
//                     </div>

//                     <div className="text-right">
//                       <p className="text-[11px] text-sky-300">एकूण दिलेले पैसे</p>
//                       <p className="text-xl font-extrabold text-sky-400">
//                         ₹{grp.totalGiven.toLocaleString("en-IN")}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Date-wise Payment Records for this Driver */}
//                   <div className="p-4 space-y-2.5">
//                     {grp.records.map((rec, i) => (
//                       <div
//                         key={rec.id || i}
//                         className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
//                       >
//                         <div>
//                           <p className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
//                             <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
//                             <span>
//                               {formatMarathiDateOnly(
//                                 rec.paymentDate || rec.createdAt
//                               )}
//                             </span>
//                             <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">
//                               {rec.paymentType || "पेमेंट"}
//                             </span>
//                           </p>
//                           {rec.note && (
//                             <p className="text-xs text-slate-400 mt-1">
//                               {rec.note}
//                             </p>
//                           )}
//                         </div>

//                         <span className="text-base font-extrabold text-emerald-400 shrink-0">
//                           ₹{Number(rec.amount || 0).toLocaleString("en-IN")}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       )}

//       {/* =================================================================== */}
//       {/* TAB 3: सगळा खर्चाचा तपशील (MONTHLY SORTED CATEGORY REPORT)          */}
//       {/* =================================================================== */}
//       {activeTab === "all-expenses" && (
//         <div className="space-y-5">
//           {/* Month Selector Bar */}
//           <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
//             <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
//               <Calendar className="w-4 h-4 text-emerald-400" />
//               महिना निवडा (मासिक खर्चाचा तपशील):
//             </p>
//             <div className="flex flex-wrap gap-2">
//               {availableMonths.map((mk) => (
//                 <button
//                   key={mk}
//                   type="button"
//                   onClick={() => setSelectedMonth(mk)}
//                   className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                     selectedMonth === mk
//                       ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800"
//                   }`}
//                 >
//                   {formatMarathiMonth(mk)}
//                 </button>
//               ))}
//               <button
//                 type="button"
//                 onClick={() => setSelectedMonth("all")}
//                 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                   selectedMonth === "all"
//                     ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                     : "bg-slate-950 text-slate-300 border-slate-800"
//                 }`}
//               >
//                 सर्व महिने
//               </button>
//             </div>
//           </div>

//           {/* Grand Monthly Summary Banner */}
//           <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
//             <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//               <div>
//                 <p className="text-xs text-slate-400">
//                   निवडलेला कालावधी:{" "}
//                   <strong className="text-white">
//                     {selectedMonth === "all"
//                       ? "सर्व महिने"
//                       : formatMarathiMonth(selectedMonth)}
//                   </strong>
//                 </p>
//                 <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
//                   एकूण खर्च: ₹{grandMonthlyTotal.toLocaleString("en-IN")}
//                 </h3>
//               </div>
//             </div>

//             {/* Sorted Category-Wise Totals Grid (Diesel, Toll, Repair, Other, Driver Payments) */}
//             <div>
//               <p className="text-xs font-semibold text-slate-400 mb-2.5">
//                 प्रकारानुसार वेगळा खर्च:
//               </p>
//               <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
//                 <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
//                   <p className="text-xs font-semibold text-amber-300">डिझेल</p>
//                   <p className="text-lg font-extrabold text-amber-400 mt-0.5">
//                     ₹{dieselTotal.toLocaleString("en-IN")}
//                   </p>
//                 </div>

//                 <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
//                   <p className="text-xs font-semibold text-slate-300">टोल</p>
//                   <p className="text-lg font-extrabold text-white mt-0.5">
//                     ₹{tollTotal.toLocaleString("en-IN")}
//                   </p>
//                 </div>

//                 <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
//                   <p className="text-xs font-semibold text-slate-300">
//                     दुरुस्ती / पंक्चर
//                   </p>
//                   <p className="text-lg font-extrabold text-white mt-0.5">
//                     ₹{repairTotal.toLocaleString("en-IN")}
//                   </p>
//                 </div>

//                 <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
//                   <p className="text-xs font-semibold text-slate-300">
//                     इतर खर्च
//                   </p>
//                   <p className="text-lg font-extrabold text-white mt-0.5">
//                     ₹{otherTotal.toLocaleString("en-IN")}
//                   </p>
//                 </div>

//                 <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-3 col-span-2 sm:col-span-2">
//                   <p className="text-xs font-semibold text-sky-300">
//                     ड्रायव्हर पगार / पेमेंट (सर्व ड्रायव्हर मिळून)
//                   </p>
//                   <p className="text-lg font-extrabold text-sky-400 mt-0.5">
//                     ₹{driverPaymentsTotal.toLocaleString("en-IN")}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Who Paid Vehicle Expenses Split: Owner vs Driver */}
//             <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
//               <div className="bg-sky-500/10 border border-sky-500/25 rounded-xl p-3">
//                 <p className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
//                   <ShieldCheck className="w-4 h-4" />
//                   मालकाने दिलेला खर्च
//                 </p>
//                 <p className="text-lg font-extrabold text-sky-400 mt-1">
//                   ₹{ownerPaidVehicleExp.toLocaleString("en-IN")}
//                 </p>
//               </div>

//               <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3">
//                 <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
//                   <Truck className="w-4 h-4" />
//                   ड्रायव्हरने दिलेला खर्च
//                 </p>
//                 <p className="text-lg font-extrabold text-emerald-400 mt-1">
//                   ₹{driverPaidVehicleExp.toLocaleString("en-IN")}
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Filter Pills for Individual Expense Entries */}
//           <div className="flex flex-wrap gap-2">
//             {[
//               { id: "all", label: `सर्व नोंदी (${monthlyExpenses.length})` },
//               { id: "डिझेल", label: "डिझेल" },
//               { id: "टोल", label: "टोल" },
//               { id: "दुरुस्ती / पंक्चर", label: "दुरुस्ती" },
//               { id: "इतर खर्च", label: "इतर" },
//               { id: "driver", label: "ड्रायव्हरने दिले" },
//               { id: "owner", label: "मालकाने दिले" },
//             ].map((btn) => (
//               <button
//                 key={btn.id}
//                 type="button"
//                 onClick={() => setDetailFilter(btn.id)}
//                 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
//                   detailFilter === btn.id
//                     ? "bg-amber-500 text-slate-950 border-amber-400"
//                     : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//                 }`}
//               >
//                 {btn.label}
//               </button>
//             ))}
//           </div>

//           {/* Filtered Expense Entries List */}
//           {visibleExpenseItems.length === 0 ? (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
//               <Fuel className="w-12 h-12 text-slate-600 mx-auto mb-3" />
//               <p className="text-base font-semibold text-slate-300">
//                 या महिन्यात या प्रकारची खर्च नोंद नाही
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-3">
//               {visibleExpenseItems.map((exp, idx) => {
//                 const isOwner = exp.paidBy === "owner";
//                 return (
//                   <div
//                     key={exp.id || idx}
//                     className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-md"
//                   >
//                     <div className="flex items-center justify-between gap-3">
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
//                           <Fuel className="w-5 h-5 text-amber-400" />
//                         </div>
//                         <div>
//                           <h4 className="text-base font-bold text-white">
//                             {exp.category || "खर्च"}
//                           </h4>
//                           <p className="text-xs text-slate-400">
//                             नोंद: {exp.driverName || "ड्रायव्हर"}
//                           </p>
//                         </div>
//                       </div>

//                       <p className="text-xl font-extrabold text-amber-400 shrink-0">
//                         ₹{Number(exp.amount || 0).toLocaleString("en-IN")}
//                       </p>
//                     </div>

//                     <div
//                       className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-bold ${
//                         isOwner
//                           ? "bg-sky-500/10 border-sky-500/30 text-sky-300"
//                           : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
//                       }`}
//                     >
//                       <span>पैसे कोणी दिले:</span>
//                       <span>
//                         {isOwner ? "मालक (Owner)" : "ड्रायव्हर (Driver)"}
//                       </span>
//                     </div>

//                     {exp.details && (
//                       <p className="text-xs text-slate-300 bg-slate-950 rounded-xl px-3 py-2 flex items-start gap-1.5">
//                         <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
//                         <span>{exp.details}</span>
//                       </p>
//                     )}

//                     <div className="flex items-center justify-end text-[11px] text-slate-500 gap-1">
//                       <Clock className="w-3 h-3" />
//                       <span>{formatMarathiDateTime(exp.createdAt)}</span>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       )}
//     </section>
//   );
// }


import { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  ArrowLeft,
  PlusCircle,
  Truck,
  Fuel,
  Wallet,
  IndianRupee,
  Clock,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Mic,
  X,
  Calendar,
  User,
  Phone,
  Receipt,
  History,
  AlertTriangle,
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

function getTodayDateInput() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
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

function formatMarathiDateOnly(val) {
  const d = parseDateValue(val);
  if (!d) return "तारीख उपलब्ध नाही";
  return `${d.getDate()} ${MARATHI_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function formatMarathiDateTime(val) {
  const d = parseDateValue(val);
  if (!d) return "तारीख उपलब्ध नाही";
  const datePart = `${d.getDate()} ${
    MARATHI_MONTHS[d.getMonth()]
  } ${d.getFullYear()}`;

  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const hour12 = hours % 12 || 12;

  let period = "सकाळी";
  if (hours >= 12 && hours < 16) period = "दुपारी";
  else if (hours >= 16 && hours < 20) period = "सायंकाळी";
  else if (hours >= 20 || hours < 4) period = "रात्री";

  return `${datePart} • ${period} ${hour12}:${minutes}`;
}

function getDriverIdentityKey(name, mobile) {
  const cleanMobile = (mobile || "").replace(/\D/g, "");
  if (cleanMobile) return cleanMobile;
  return (name || "ड्रायव्हर").trim().toLowerCase();
}

// Helper to get Uchal settled vs remaining amounts safely
function getUchalMetrics(rec) {
  const total = Number(rec.amount || 0);
  const settled = Number(rec.uchalSettledAmount ?? 0);
  const remaining =
    rec.uchalRemainingAmount !== undefined
      ? Math.max(0, Number(rec.uchalRemainingAmount))
      : Math.max(0, total - settled);
  const history = Array.isArray(rec.settlementHistory)
    ? rec.settlementHistory
    : [];
  return { total, settled, remaining, history };
}

// Reusable Voice-to-Text Mic Button
function VoiceMicButton({
  fieldId,
  activeMicField,
  setActiveMicField,
  onTranscript,
  isNumeric = false,
  onError,
}) {
  const recognitionRef = useRef(null);
  const isListening = activeMicField === fieldId;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore
        }
      }
    };
  }, []);

  const handleMicClick = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError("तुमच्या मोबाईल ब्राउझरमध्ये व्हॉइस टायपिंग सपोर्ट नाही.");
      return;
    }

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore
      }
      setActiveMicField(null);
      return;
    }

    onError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "mr-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setActiveMicField(fieldId);
    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript || "";
      if (isNumeric) {
        const digitsOnly = spokenText.replace(/\D/g, "");
        if (digitsOnly) {
          onTranscript(digitsOnly);
        } else {
          onError("आवाजातून रक्कम समजली नाही, कृपया पुन्हा बोला.");
        }
      } else {
        onTranscript(spokenText.trim());
      }
    };
    recognition.onerror = () => setActiveMicField(null);
    recognition.onend = () => setActiveMicField(null);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      setActiveMicField(null);
    }
  };

  return (
    <button
      type="button"
      onClick={handleMicClick}
      title="बोलून टाईप करा"
      className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
        isListening
          ? "bg-red-500 text-white animate-pulse"
          : "bg-slate-800 hover:bg-slate-700 text-amber-400"
      }`}
    >
      <Mic className="w-4 h-4" />
    </button>
  );
}

export default function OwnerExpenses({ user, onBack }) {
  // 3 Sorted Tabs: "add-expense" | "driver-payments" | "all-expenses"
  const [activeTab, setActiveTab] = useState("add-expense");
  const [activeMicField, setActiveMicField] = useState(null);

  // Firestore + LocalStorage cached collections
  const [expenses, setExpenses] = useState(() =>
    readCachedArray("owner_cached_expenses")
  );
  const [driverPayments, setDriverPayments] = useState(() =>
    readCachedArray("owner_cached_driver_payments")
  );
  const [drivers, setDrivers] = useState(() =>
    readCachedArray("owner_cached_drivers")
  );
  const [trips, setTrips] = useState(() =>
    readCachedArray("owner_cached_trips")
  );

  // Shared Month Filter (defaults to current month YYYY-MM)
  const currentMonthKey = getMonthKey(new Date().toISOString());
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  // Feedback alerts
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // TAB 1 STATE: Add Vehicle/Trip Expense
  const [expCategory, setExpCategory] = useState("डिझेल");
  const [expAmount, setExpAmount] = useState("");
  const [expPaidBy, setExpPaidBy] = useState("owner"); // "owner" | "driver"
  const [expDriverMobile, setExpDriverMobile] = useState("");
  const [expDetails, setExpDetails] = useState("");

  // TAB 2 STATE: Add Driver Payment (Order: पगार -> उचल -> भत्ता)
  const [payDriverMode, setPayDriverMode] = useState("existing"); // "existing" | "new"
  const [selectedDriverKey, setSelectedDriverKey] = useState("");
  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverMobile, setNewDriverMobile] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(getTodayDateInput);
  const [payType, setPayType] = useState("पगार"); // "पगार" | "उचल" | "भत्ता"
  const [settleUchalWithPagar, setSettleUchalWithPagar] = useState(true); // true = deduct uchal from pagar, false = keep uchal as-is
  const [payNote, setPayNote] = useState("");

  // TAB 2 STATE: Separate Uchal Settlement Card Panel (if owner settles without salary)
  const [sortingDriverKey, setSortingDriverKey] = useState(null);
  const [sortUchalAmount, setSortUchalAmount] = useState("");
  const [sortUchalDate, setSortUchalDate] = useState(getTodayDateInput);
  const [sortUchalReason, setSortUchalReason] = useState(
    "ड्रायव्हर खर्चातून वजा केले"
  );
  const [sortUchalNote, setSortUchalNote] = useState("");
  const [sortError, setSortError] = useState("");

  // TAB 3 STATE: Category/Payer Sub-filter
  const [detailFilter, setDetailFilter] = useState("all");

  // Real-time Firestore listeners
  useEffect(() => {
    const unsubExp = onSnapshot(
      collection(db, "expenses"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setExpenses(list);
        localStorage.setItem("owner_cached_expenses", JSON.stringify(list));
      },
      (err) => console.warn("Expenses offline cache used:", err.message)
    );

    const unsubPay = onSnapshot(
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

    const unsubDrivers = onSnapshot(
      collection(db, "drivers"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setDrivers(list);
        localStorage.setItem("owner_cached_drivers", JSON.stringify(list));
      },
      (err) => console.warn("Drivers offline cache used:", err.message)
    );

    const unsubTrips = onSnapshot(
      collection(db, "trips"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTrips(list);
        localStorage.setItem("owner_cached_trips", JSON.stringify(list));
      },
      (err) => console.warn("Trips offline cache used:", err.message)
    );

    return () => {
      unsubExp();
      unsubPay();
      unsubDrivers();
      unsubTrips();
    };
  }, []);

  // Build deduplicated list of ALL drivers
  const knownDriversMap = new Map();
  const registerDriver = (name, mobile) => {
    const cleanMobile = (mobile || "").replace(/\D/g, "");
    const cleanName = (name || "").replace(/\s*\(मालक\)\s*/g, "").trim();
    if (!cleanName && !cleanMobile) return;
    if (cleanMobile && cleanMobile === (user?.mobile || "").replace(/\D/g, "")) {
      return;
    }
    const key = getDriverIdentityKey(cleanName, cleanMobile);
    if (!knownDriversMap.has(key)) {
      knownDriversMap.set(key, {
        key,
        name: cleanName || "ड्रायव्हर",
        mobile: cleanMobile,
      });
    }
  };

  drivers.forEach((d) => registerDriver(d.name, d.mobile));
  trips.forEach((t) => registerDriver(t.driverName, t.driverMobile));
  expenses.forEach((e) => registerDriver(e.driverName, e.driverMobile));
  driverPayments.forEach((p) => registerDriver(p.driverName, p.driverMobile));

  const knownDriversList = Array.from(knownDriversMap.values());

  useEffect(() => {
    if (knownDriversList.length > 0 && !selectedDriverKey) {
      setSelectedDriverKey(knownDriversList[0].key);
      setPayDriverMode("existing");
    } else if (knownDriversList.length === 0) {
      setPayDriverMode("new");
    }
  }, [knownDriversList.length]);

  // Calculate pending Uchal for any given driver key
  const getDriverPendingUchal = (drvKey) => {
    if (!drvKey) return 0;
    return driverPayments
      .filter((p) => {
        const pKey = getDriverIdentityKey(p.driverName, p.driverMobile);
        return pKey === drvKey && p.paymentType === "उचल";
      })
      .reduce((sum, p) => sum + getUchalMetrics(p).remaining, 0);
  };

  // Active driver key in Tab 2 form
  const activeFormDriverKey =
    payDriverMode === "existing" && knownDriversList.length > 0
      ? selectedDriverKey
      : getDriverIdentityKey(newDriverName, newDriverMobile);

  const selectedDriverPendingUchal = getDriverPendingUchal(activeFormDriverKey);

  // Live calculation preview when payType === "पगार" and selectedDriverPendingUchal > 0
  const numericPayInput = Number(payAmount) || 0;
  const shouldAdjustUchal =
    payType === "पगार" &&
    selectedDriverPendingUchal > 0 &&
    settleUchalWithPagar;

  const previewUchalDeducted = shouldAdjustUchal
    ? Math.min(selectedDriverPendingUchal, numericPayInput)
    : 0;
  const previewRemainingUchalAfter = shouldAdjustUchal
    ? Math.max(0, selectedDriverPendingUchal - previewUchalDeducted)
    : selectedDriverPendingUchal;
  const previewCashToGive =
    payType === "पगार"
      ? Math.max(0, numericPayInput - previewUchalDeducted)
      : numericPayInput;

  // Available Months list across expenses & driverPayments
  const monthKeysSet = new Set([currentMonthKey]);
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

  // Helper to apply FIFO settlement to a driver's pending Uchal records
  const applyFifoUchalSettlement = (
    drvKey,
    amountToSettle,
    settledDate,
    reasonText,
    noteText
  ) => {
    const driverPendingUchalRecords = driverPayments
      .filter((p) => {
        const pKey = getDriverIdentityKey(p.driverName, p.driverMobile);
        if (pKey !== drvKey || p.paymentType !== "उचल") return false;
        return getUchalMetrics(p).remaining > 0;
      })
      .sort((a, b) => {
        const da = parseDateValue(a.paymentDate || a.createdAt)?.getTime() || 0;
        const dbTime =
          parseDateValue(b.paymentDate || b.createdAt)?.getTime() || 0;
        return da - dbTime;
      });

    let remainingToSort = amountToSettle;
    const updatesById = new Map();

    driverPendingUchalRecords.forEach((rec) => {
      if (remainingToSort <= 0) return;
      const { settled, remaining, history } = getUchalMetrics(rec);
      const applied = Math.min(remainingToSort, remaining);
      remainingToSort -= applied;

      const updatedSettled = settled + applied;
      const updatedRemaining = Math.max(0, remaining - applied);
      const updatedStatus = updatedRemaining === 0 ? "settled" : "partial";
      const updatedHistory = [
        ...history,
        {
          amount: applied,
          settledAt: settledDate,
          reason: reasonText,
          note: noteText,
        },
      ];

      updatesById.set(rec.id, {
        uchalSettledAmount: updatedSettled,
        uchalRemainingAmount: updatedRemaining,
        uchalStatus: updatedStatus,
        settlementHistory: updatedHistory,
      });
    });

    updatesById.forEach((patch, recId) => {
      if (recId && !String(recId).startsWith("local-")) {
        updateDoc(doc(db, "driver_payments", recId), patch).catch((err) =>
          console.warn("Uchal settlement sync queued:", err)
        );
      }
    });

    return updatesById;
  };

  // ===========================================================================
  // HANDLER 1: SAVE VEHICLE / TRIP EXPENSE (TAB 1)
  // ===========================================================================
  const handleSaveExpense = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const numericAmt = Number(expAmount);
    if (!expAmount || numericAmt <= 0) {
      setErrorMsg("कृपया खर्चाची योग्य रक्कम टाका.");
      return;
    }

    let recordedByName = `${user?.name || "मालक"} (मालक)`;
    let recordedByMobile = user?.mobile || "";

    if (expPaidBy === "driver" && expDriverMobile) {
      const matchedDrv = knownDriversList.find(
        (d) => d.key === expDriverMobile
      );
      if (matchedDrv) {
        recordedByName = matchedDrv.name;
        recordedByMobile = matchedDrv.mobile;
      }
    }

    const payload = {
      category: expCategory,
      amount: numericAmt,
      paidBy: expPaidBy, // "owner" | "driver"
      driverName: recordedByName,
      driverMobile: recordedByMobile,
      details: expDetails.trim(),
      createdAt: new Date().toISOString(),
    };

    addDoc(collection(db, "expenses"), payload).catch((err) =>
      console.warn("Expense sync queued:", err)
    );

    const nextList = [{ id: `local-${Date.now()}`, ...payload }, ...expenses];
    setExpenses(nextList);
    localStorage.setItem("owner_cached_expenses", JSON.stringify(nextList));

    setExpCategory("डिझेल");
    setExpAmount("");
    setExpPaidBy("owner");
    setExpDetails("");
    setSelectedMonth(currentMonthKey);
    setSuccessMsg(
      `₹${numericAmt.toLocaleString("en-IN")} (${expCategory}) खर्च जतन झाला!`
    );
  };

  // ===========================================================================
  // HANDLER 2: SAVE DRIVER PAYMENT (पगार / उचल / भत्ता + AUTO UCHAL SETTLE)
  // ===========================================================================
  const handleSaveDriverPayment = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    let targetName = "";
    let targetMobile = "";

    if (payDriverMode === "existing" && knownDriversList.length > 0) {
      const found = knownDriversList.find((d) => d.key === selectedDriverKey);
      if (!found) {
        setErrorMsg("कृपया ड्रायव्हर निवडा.");
        return;
      }
      targetName = found.name;
      targetMobile = found.mobile;
    } else {
      if (!newDriverName.trim()) {
        setErrorMsg("कृपया ड्रायव्हरचे नाव टाका.");
        return;
      }
      targetName = newDriverName.trim();
      targetMobile = newDriverMobile.replace(/\D/g, "");
    }

    const numericAmt = Number(payAmount);
    if (!payAmount || numericAmt <= 0) {
      setErrorMsg("कृपया योग्य रक्कम टाका.");
      return;
    }

    if (!payDate) {
      setErrorMsg("कृपया तारीख निवडा.");
      return;
    }

    const drvKey = getDriverIdentityKey(targetName, targetMobile);
    const currentPendingUchal = getDriverPendingUchal(drvKey);

    const isUchal = payType === "उचल";
    const isPagar = payType === "पगार";
    const willSettleUchalNow =
      isPagar && currentPendingUchal > 0 && settleUchalWithPagar;

    const uchalDeducted = willSettleUchalNow
      ? Math.min(currentPendingUchal, numericAmt)
      : 0;
    const netCashPaid = isPagar
      ? Math.max(0, numericAmt - uchalDeducted)
      : numericAmt;
    const uchalLeftAfter = willSettleUchalNow
      ? Math.max(0, currentPendingUchal - uchalDeducted)
      : currentPendingUchal;

    // 1. If settling uchal inside Pagar, update FIFO uchal records first
    let updatedPaymentsList = [...driverPayments];
    if (uchalDeducted > 0) {
      const updatesMap = applyFifoUchalSettlement(
        drvKey,
        uchalDeducted,
        payDate,
        "पगारातून वजा केले",
        payNote.trim()
      );
      updatedPaymentsList = updatedPaymentsList.map((p) =>
        updatesMap.has(p.id) ? { ...p, ...updatesMap.get(p.id) } : p
      );
    }

    // 2. Create the new payment record (पगार / उचल / भत्ता)
    const payload = {
      driverName: targetName,
      driverMobile: targetMobile,
      amount: numericAmt,
      netCashPaid,
      uchalAdjusted: uchalDeducted,
      uchalSkipped: isPagar && currentPendingUchal > 0 && !settleUchalWithPagar,
      paymentDate: payDate, // YYYY-MM-DD
      paymentType: payType, // "पगार" | "उचल" | "भत्ता"
      note: payNote.trim(),
      paidByOwner: user?.name || "मालक",
      createdAt: new Date().toISOString(),
      ...(isUchal
        ? {
            uchalSettledAmount: 0,
            uchalRemainingAmount: numericAmt,
            uchalStatus: "pending",
            settlementHistory: [],
          }
        : {}),
    };

    addDoc(collection(db, "driver_payments"), payload).catch((err) =>
      console.warn("Driver payment sync queued:", err)
    );

    const finalPaymentsList = [
      { id: `local-pay-${Date.now()}`, ...payload },
      ...updatedPaymentsList,
    ];
    setDriverPayments(finalPaymentsList);
    localStorage.setItem(
      "owner_cached_driver_payments",
      JSON.stringify(finalPaymentsList)
    );

    // Reset inputs
    setPayAmount("");
    setPayNote("");
    setNewDriverName("");
    setNewDriverMobile("");
    setSettleUchalWithPagar(true);
    setSelectedMonth(getMonthKey(payDate));

    // Clear Marathi confirmation message
    if (isUchal) {
      setSuccessMsg(
        `${targetName} यांना ₹${numericAmt.toLocaleString(
          "en-IN"
        )} उचल नोंदवली गेली!`
      );
    } else if (willSettleUchalNow) {
      setSuccessMsg(
        `${targetName} यांचा पगार ₹${numericAmt.toLocaleString(
          "en-IN"
        )} नोंदवला गेला (₹${uchalDeducted.toLocaleString(
          "en-IN"
        )} उचल वजा, ₹${netCashPaid.toLocaleString(
          "en-IN"
        )} हातात दिले, उरलेली उचल: ₹${uchalLeftAfter.toLocaleString("en-IN")})`
      );
    } else if (isPagar && currentPendingUchal > 0 && !settleUchalWithPagar) {
      setSuccessMsg(
        `${targetName} यांना ₹${numericAmt.toLocaleString(
          "en-IN"
        )} पगार दिला (₹${currentPendingUchal.toLocaleString(
          "en-IN"
        )} उचल तशीच बाकी ठेवली आहे).`
      );
    } else {
      setSuccessMsg(
        `${targetName} यांना ₹${numericAmt.toLocaleString(
          "en-IN"
        )} (${payType}) जतन केले!`
      );
    }
  };

  // ===========================================================================
  // HANDLER 3: SEPARATE UCHAL SETTLEMENT BUTTON ON DRIVER CARD
  // ===========================================================================
  const openUchalSortPanel = (drvGroup) => {
    setSortingDriverKey(drvGroup.key);
    setSortUchalAmount("");
    setSortUchalDate(getTodayDateInput());
    setSortUchalReason("ड्रायव्हर खर्चातून वजा केले");
    setSortUchalNote("");
    setSortError("");
  };

  const handleConfirmUchalSort = (e, drvGroup) => {
    e.preventDefault();
    setSortError("");
    setSuccessMsg("");

    const sortAmt = Number(sortUchalAmount);
    if (!sortUchalAmount || sortAmt <= 0) {
      setSortError("कृपया सेटल करायची योग्य रक्कम टाका.");
      return;
    }

    if (sortAmt > drvGroup.pendingUchalTotal) {
      setSortError(
        `सेटल रक्कम बाकी उचलपेक्षा (₹${drvGroup.pendingUchalTotal.toLocaleString(
          "en-IN"
        )}) जास्त असू शकत नाही.`
      );
      return;
    }

    if (!sortUchalDate) {
      setSortError("कृपया सेटलमेंटची तारीख निवडा.");
      return;
    }

    const updatesById = applyFifoUchalSettlement(
      drvGroup.key,
      sortAmt,
      sortUchalDate,
      sortUchalReason,
      sortUchalNote.trim()
    );

    const nextPayments = driverPayments.map((p) =>
      updatesById.has(p.id) ? { ...p, ...updatesById.get(p.id) } : p
    );
    setDriverPayments(nextPayments);
    localStorage.setItem(
      "owner_cached_driver_payments",
      JSON.stringify(nextPayments)
    );

    setSortingDriverKey(null);
    setSortUchalAmount("");
    setSortUchalNote("");
    setSuccessMsg(
      `${drvGroup.name} यांची ₹${sortAmt.toLocaleString(
        "en-IN"
      )} उचल सेटल झाली! (${sortUchalReason})`
    );
  };

  // ===========================================================================
  // FILTERED MONTHLY DATA FOR TAB 2 & TAB 3
  // ===========================================================================
  const monthlyExpenses = expenses
    .filter((item) => {
      if (selectedMonth === "all") return true;
      return getMonthKey(item.createdAt) === selectedMonth;
    })
    .sort((a, b) => {
      const da = parseDateValue(a.createdAt)?.getTime() || 0;
      const dbTime = parseDateValue(b.createdAt)?.getTime() || 0;
      return dbTime - da;
    });

  // Include records in selectedMonth OR any pending Uchal so pending advance is always visible
  const visibleDriverPayments = driverPayments
    .filter((item) => {
      if (selectedMonth === "all") return true;
      const inSelectedMonth =
        getMonthKey(item.paymentDate || item.createdAt) === selectedMonth;
      if (inSelectedMonth) return true;
      if (item.paymentType === "उचल") {
        return getUchalMetrics(item).remaining > 0;
      }
      return false;
    })
    .sort((a, b) => {
      const da = parseDateValue(a.paymentDate || a.createdAt)?.getTime() || 0;
      const dbTime =
        parseDateValue(b.paymentDate || b.createdAt)?.getTime() || 0;
      return dbTime - da;
    });

  // Group Driver Payments by Driver (Multiple Drivers Separated)
  const driverPaymentGroupsMap = new Map();
  visibleDriverPayments.forEach((p) => {
    const cleanMobile = (p.driverMobile || "").replace(/\D/g, "");
    const key = getDriverIdentityKey(p.driverName, cleanMobile);

    if (!driverPaymentGroupsMap.has(key)) {
      driverPaymentGroupsMap.set(key, {
        key,
        name: p.driverName || "ड्रायव्हर",
        mobile: cleanMobile,
        pendingUchalTotal: 0,
        settledUchalTotal: 0,
        grossSalaryAllowanceTotal: 0,
        netCashSalaryAllowanceTotal: 0,
        records: [],
      });
    }

    const grp = driverPaymentGroupsMap.get(key);
    grp.records.push(p);

    if (p.paymentType === "उचल") {
      const { settled, remaining } = getUchalMetrics(p);
      grp.pendingUchalTotal += remaining;
      grp.settledUchalTotal += settled;
    } else {
      grp.grossSalaryAllowanceTotal += Number(p.amount || 0);
      grp.netCashSalaryAllowanceTotal += Number(
        p.netCashPaid !== undefined ? p.netCashPaid : p.amount || 0
      );
    }
  });
  const groupedDriverPayments = Array.from(driverPaymentGroupsMap.values());

  // Category-wise monthly totals for Tab 3
  const sumByCategory = (catName) =>
    monthlyExpenses
      .filter((e) => e.category === catName)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const dieselTotal = sumByCategory("डिझेल");
  const tollTotal = sumByCategory("टोल");
  const repairTotal = sumByCategory("दुरुस्ती / पंक्चर");
  const otherTotal = sumByCategory("इतर खर्च");

  const vehicleExpensesTotal =
    dieselTotal + tollTotal + repairTotal + otherTotal;

  const monthlyNetCashSalaryAllowance = visibleDriverPayments
    .filter((p) => p.paymentType !== "उचल")
    .reduce(
      (sum, p) =>
        sum +
        Number(p.netCashPaid !== undefined ? p.netCashPaid : p.amount || 0),
      0
    );

  const monthlyUchalGiven = visibleDriverPayments
    .filter((p) => p.paymentType === "उचल")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalPendingUchalAllDrivers = driverPayments
    .filter((p) => p.paymentType === "उचल")
    .reduce((sum, p) => sum + getUchalMetrics(p).remaining, 0);

  const grandMonthlyTotal =
    vehicleExpensesTotal + monthlyNetCashSalaryAllowance + monthlyUchalGiven;

  const ownerPaidVehicleExp = monthlyExpenses
    .filter((e) => e.paidBy === "owner")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const driverPaidVehicleExp = monthlyExpenses
    .filter((e) => e.paidBy === "driver")
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const visibleExpenseItems = monthlyExpenses.filter((item) => {
    if (detailFilter === "all") return true;
    if (detailFilter === "owner") return item.paidBy === "owner";
    if (detailFilter === "driver") return item.paidBy === "driver";
    return item.category === detailFilter;
  });

  const expenseCategories = ["डिझेल", "टोल", "दुरुस्ती / पंक्चर", "इतर खर्च"];
  // Exact requested button order: पगार -> उचल -> भत्ता
  const paymentTypes = ["पगार", "उचल", "भत्ता"];
  const uchalSortReasons = [
    "ड्रायव्हर खर्चातून वजा केले",
    "पगारातून वजा केले (पैसे दिले नाहीत)",
    "रोख परत दिले / हिशोब पूर्ण",
  ];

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

      {/* Page Header */}
      <div className="px-1">
        <h2 className="text-xl font-bold text-white">
          खर्च आणि ड्रायव्हर पगार / उचल
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">
          खर्च नोंदवा, ड्रायव्हर पगार व उचल सेटल करा आणि महिनावार हिशोब पहा
        </p>
      </div>

      {/* =================================================================== */}
      {/* 3 SORTED TABS IN EXACT ORDER                                        */}
      {/* =================================================================== */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            setActiveTab("add-expense");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "add-expense"
              ? "bg-amber-500 text-slate-950 border-amber-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span>खर्च नोंदवा</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("driver-payments");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "driver-payments"
              ? "bg-sky-500 text-slate-950 border-sky-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <Truck className="w-4 h-4 shrink-0" />
          <span>ड्रायव्हर पेमेंट</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("all-expenses");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`py-3.5 px-2 sm:px-3 rounded-2xl font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "all-expenses"
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <Receipt className="w-4 h-4 shrink-0" />
          <span>सगळा खर्चाचा तपशील</span>
        </button>
      </div>

      {/* Voice Mic Active Banner */}
      {activeMicField && (
        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
          <Mic className="w-4 h-4 text-red-400" />
          <span>माईक चालू आहे... कृपया स्पष्ट बोला</span>
        </div>
      )}

      {/* Alerts */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-sm font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-emerald-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: खर्च नोंदवा (ADD EXPENSE FORM)                                 */}
      {/* =================================================================== */}
      {activeTab === "add-expense" && (
        <form
          onSubmit={handleSaveExpense}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-lg font-bold text-white">नवीन खर्च नोंदवा</h3>
            <span className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
              माईकने बोलून भरा
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              खर्चाचा प्रकार निवडा
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {expenseCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setExpCategory(cat)}
                  className={`py-3 px-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    expCategory === cat
                      ? "bg-amber-500 text-slate-950 border-amber-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">
              खर्चाची रक्कम (₹)
            </label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-amber-500">
              <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
              <input
                type="number"
                min="1"
                placeholder="रक्कम टाका किंवा बोला (उदा. 2500)"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <VoiceMicButton
                fieldId="tab1ExpAmt"
                activeMicField={activeMicField}
                setActiveMicField={setActiveMicField}
                isNumeric={true}
                onError={setErrorMsg}
                onTranscript={(digits) => setExpAmount(digits)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-amber-400" />
              पैसे कोणी दिले?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExpPaidBy("owner")}
                className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                  expPaidBy === "owner"
                    ? "bg-sky-500 text-slate-950 border-sky-400"
                    : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                मालक (Owner)
              </button>

              <button
                type="button"
                onClick={() => setExpPaidBy("driver")}
                className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                  expPaidBy === "driver"
                    ? "bg-emerald-500 text-slate-950 border-emerald-400"
                    : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                ड्रायव्हर (Driver)
              </button>
            </div>
          </div>

          {expPaidBy === "driver" && knownDriversList.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                कोणत्या ड्रायव्हरने पैसे दिले? (ऐच्छिक)
              </label>
              <div className="flex flex-wrap gap-2">
                {knownDriversList.map((drv) => (
                  <button
                    key={drv.key}
                    type="button"
                    onClick={() =>
                      setExpDriverMobile(
                        expDriverMobile === drv.key ? "" : drv.key
                      )
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      expDriverMobile === drv.key
                        ? "bg-emerald-500 text-slate-950 border-emerald-400"
                        : "bg-slate-950 text-slate-300 border-slate-800"
                    }`}
                  >
                    {drv.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">
              अजून माहिती (ऐच्छिक)
            </label>
            <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-amber-500">
              <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
              <textarea
                rows={2}
                placeholder="पंपाचे नाव, किती लिटर डिझेल किंवा इतर माहिती बोला"
                value={expDetails}
                onChange={(e) => setExpDetails(e.target.value)}
                className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <VoiceMicButton
                fieldId="tab1ExpDetails"
                activeMicField={activeMicField}
                setActiveMicField={setActiveMicField}
                onError={setErrorMsg}
                onTranscript={(text) =>
                  setExpDetails((prev) => (prev ? `${prev} ${text}` : text))
                }
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer"
          >
            खर्च जतन करा
          </button>
        </form>
      )}

      {/* =================================================================== */}
      {/* TAB 2: ड्रायव्हर पेमेंट (पगार -> उचल -> भत्ता + AUTO UCHAL SETTLE)   */}
      {/* =================================================================== */}
      {activeTab === "driver-payments" && (
        <div className="space-y-5">
          {/* Add Driver Payment Form */}
          <form
            onSubmit={handleSaveDriverPayment}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                ड्रायव्हर पगार / उचल / भत्ता नोंदवा
              </h3>
              <span className="text-[11px] text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-full">
                अनेक ड्रायव्हर सपोर्ट
              </span>
            </div>

            {/* Step 1: Select Driver */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-200">
                  ड्रायव्हर निवडा
                </label>
                {knownDriversList.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPayDriverMode(
                        payDriverMode === "existing" ? "new" : "existing"
                      )
                    }
                    className="text-xs font-bold text-sky-400 hover:text-sky-300 underline cursor-pointer"
                  >
                    {payDriverMode === "existing"
                      ? "+ नवीन ड्रायव्हर नाव टाका"
                      : "यादीतून ड्रायव्हर निवडा"}
                  </button>
                )}
              </div>

              {payDriverMode === "existing" && knownDriversList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {knownDriversList.map((drv) => {
                    const drvPendingUchal = getDriverPendingUchal(drv.key);
                    return (
                      <button
                        key={drv.key}
                        type="button"
                        onClick={() => {
                          setSelectedDriverKey(drv.key);
                          setSettleUchalWithPagar(true);
                        }}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          selectedDriverKey === drv.key
                            ? "bg-sky-500/20 border-sky-400 text-white"
                            : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                              selectedDriverKey === drv.key
                                ? "bg-sky-500 text-slate-950"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            <User className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">
                              {drv.name}
                            </p>
                            {drv.mobile && (
                              <p className="text-[11px] text-slate-400">
                                +91 {drv.mobile}
                              </p>
                            )}
                          </div>
                        </div>

                        {drvPendingUchal > 0 && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                            उचल: ₹{drvPendingUchal.toLocaleString("en-IN")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      ड्रायव्हरचे नाव *
                    </label>
                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        placeholder="ड्रायव्हरचे पूर्ण नाव टाका किंवा बोला"
                        value={newDriverName}
                        onChange={(e) => setNewDriverName(e.target.value)}
                        className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                      />
                      <VoiceMicButton
                        fieldId="newDrvName"
                        activeMicField={activeMicField}
                        setActiveMicField={setActiveMicField}
                        onError={setErrorMsg}
                        onTranscript={(text) => setNewDriverName(text)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      मोबाईल नंबर (ऐच्छिक)
                    </label>
                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="१० अंकी मोबाईल नंबर"
                        value={newDriverMobile}
                        onChange={(e) =>
                          setNewDriverMobile(e.target.value.replace(/\D/g, ""))
                        }
                        className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Payment Type in Exact Order: पगार -> उचल -> भत्ता */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                कशासाठी पैसे दिले?
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {paymentTypes.map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => {
                      setPayType(pt);
                      setSettleUchalWithPagar(true);
                    }}
                    className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
                      payType === pt
                        ? pt === "पगार"
                          ? "bg-emerald-500 text-slate-950 border-emerald-400"
                          : pt === "उचल"
                          ? "bg-amber-500 text-slate-950 border-amber-400"
                          : "bg-sky-500 text-slate-950 border-sky-400"
                        : "bg-slate-950 text-slate-300 border-slate-800"
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Amount + Date Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1.5">
                  {payType === "पगार"
                    ? "एकूण पगार रक्कम (₹) *"
                    : payType === "उचल"
                    ? "उचल रक्कम (₹) *"
                    : "भत्ता रक्कम (₹) *"}
                </label>
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
                  <IndianRupee className="w-4 h-4 text-sky-400 shrink-0" />
                  <input
                    type="number"
                    min="1"
                    placeholder="रक्कम टाका"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                  />
                  <VoiceMicButton
                    fieldId="drvPayAmt"
                    activeMicField={activeMicField}
                    setActiveMicField={setActiveMicField}
                    isNumeric={true}
                    onError={setErrorMsg}
                    onTranscript={(digits) => setPayAmount(digits)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1.5">
                  तारीख निवडा *
                </label>
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-sky-400">
                  <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full bg-transparent text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* AUTOMATIC UCHAL SETTLEMENT BOX (Appears ONLY when payType === "पगार" AND driver has pending उचल) */}
            {payType === "पगार" && selectedDriverPendingUchal > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-amber-300">
                      या ड्रायव्हरच्या नावावर ₹
                      {selectedDriverPendingUchal.toLocaleString("en-IN")} उचल
                      बाकी आहे!
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      पगारातून उचल सेटल (वजा) करायची की उचल तशीच ठेवून पूर्ण
                      पगार द्यायचा ते निवडा:
                    </p>
                  </div>
                </div>

                {/* Toggle: Settle Uchal vs Keep Uchal As-Is */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSettleUchalWithPagar(true)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      settleUchalWithPagar
                        ? "bg-emerald-500 text-slate-950 border-emerald-400"
                        : "bg-slate-950 text-slate-300 border-slate-800"
                    }`}
                  >
                    उचल वजा (Settle) करून पगार द्या
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettleUchalWithPagar(false)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      !settleUchalWithPagar
                        ? "bg-sky-500 text-slate-950 border-sky-400"
                        : "bg-slate-950 text-slate-300 border-slate-800"
                    }`}
                  >
                    उचल तशीच ठेवा (फक्त पगार नोंदवा)
                  </button>
                </div>

                {/* Live Calculation Breakdown Box */}
                {numericPayInput > 0 && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm">
                    {settleUchalWithPagar ? (
                      <>
                        <div className="flex items-center justify-between text-slate-300">
                          <span>एकूण पगार:</span>
                          <span className="font-bold text-white">
                            ₹{numericPayInput.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-amber-300">
                          <span>उचलमधून वजा (Settle) झाले:</span>
                          <span className="font-bold">
                            - ₹{previewUchalDeducted.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
                          <span className="font-bold text-emerald-300">
                            ड्रायव्हरला हातात द्यायचा पगार:
                          </span>
                          <span className="text-base font-extrabold text-emerald-400">
                            ₹{previewCashToGive.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-semibold text-slate-300">
                            या नंतर उरलेली बाकी उचल:
                          </span>
                          <span
                            className={`font-extrabold ${
                              previewRemainingUchalAfter > 0
                                ? "text-rose-400"
                                : "text-emerald-400"
                            }`}
                          >
                            {previewRemainingUchalAfter > 0
                              ? `₹${previewRemainingUchalAfter.toLocaleString(
                                  "en-IN"
                                )} बाकी राहील`
                              : "₹0 (उचल पूर्ण क्लिअर!)"}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-emerald-300">
                          <span className="font-bold">
                            ड्रायव्हरला पूर्ण पगार दिला जाईल:
                          </span>
                          <span className="text-base font-extrabold text-emerald-400">
                            ₹{numericPayInput.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-rose-300">
                          <span>उचल तशीच बाकी राहील:</span>
                          <span className="font-bold">
                            ₹
                            {selectedDriverPendingUchal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Note + Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                टीप (ऐच्छिक)
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="उदा. रोख दिले / PhonePe / महिन्याचा पगार"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="drvPayNote"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  onError={setErrorMsg}
                  onTranscript={(text) => setPayNote(text)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer"
            >
              {payType === "पगार"
                ? "पगार जतन करा"
                : payType === "उचल"
                ? "उचल जतन करा"
                : "भत्ता जतन करा"}
            </button>
          </form>

          {/* Month Filter Strip */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-sky-400" />
              महिना निवडा (सर्व बाकी उचल नेहमी वर दिसेल):
            </p>
            <div className="flex flex-wrap gap-2">
              {availableMonths.map((mk) => (
                <button
                  key={mk}
                  type="button"
                  onClick={() => setSelectedMonth(mk)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    selectedMonth === mk
                      ? "bg-sky-500 text-slate-950 border-sky-400"
                      : "bg-slate-950 text-slate-300 border-slate-800"
                  }`}
                >
                  {formatMarathiMonth(mk)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedMonth("all")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  selectedMonth === "all"
                    ? "bg-sky-500 text-slate-950 border-sky-400"
                    : "bg-slate-950 text-slate-300 border-slate-800"
                }`}
              >
                सर्व महिने
              </button>
            </div>
          </div>

          {/* Driver-wise Cards (Multiple Drivers Separated) */}
          {groupedDriverPayments.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-300">
                या महिन्यात ड्रायव्हर पगार किंवा उचलची नोंद नाही
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedDriverPayments.map((grp) => {
                const isSortingThisDriver = sortingDriverKey === grp.key;
                const hasPendingUchal = grp.pendingUchalTotal > 0;

                return (
                  <div
                    key={grp.key}
                    className={`bg-slate-900 border rounded-2xl overflow-hidden shadow-lg ${
                      hasPendingUchal
                        ? "border-amber-500/40"
                        : "border-sky-500/30"
                    }`}
                  >
                    {/* Driver Header */}
                    <div className="bg-slate-800/70 border-b border-slate-800 p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
                          <User className="w-6 h-6 text-sky-400" />
                        </div>
                        <div>
                          <h4 className="text-base sm:text-lg font-bold text-white">
                            {grp.name}
                          </h4>
                          {grp.mobile && (
                            <p className="text-xs text-slate-400">
                              +91 {grp.mobile}
                            </p>
                          )}
                        </div>
                      </div>

                      {hasPendingUchal ? (
                        <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/35">
                          उचल बाकी: ₹
                          {grp.pendingUchalTotal.toLocaleString("en-IN")}
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          उचल क्लिअर (₹0)
                        </span>
                      )}
                    </div>

                    {/* 3 Clear Driver Summary Boxes */}
                    <div className="grid grid-cols-3 divide-x divide-slate-800 bg-slate-950/70 border-b border-slate-800 text-center py-3 px-2">
                      <div>
                        <p className="text-[11px] text-rose-300 font-medium">
                          बाकी उचल
                        </p>
                        <p
                          className={`text-sm sm:text-base font-extrabold mt-0.5 ${
                            hasPendingUchal
                              ? "text-rose-400"
                              : "text-emerald-400"
                          }`}
                        >
                          ₹{grp.pendingUchalTotal.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-amber-300 font-medium">
                          सेटल उचल (वजा)
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-amber-400 mt-0.5">
                          ₹{grp.settledUchalTotal.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-sky-300 font-medium">
                          हातात दिले (पगार/भत्ता)
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-sky-400 mt-0.5">
                          ₹
                          {grp.netCashSalaryAllowanceTotal.toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Optional Separate Uchal Settle Button on Driver Card */}
                    {hasPendingUchal && (
                      <div className="p-4 pb-0">
                        <button
                          type="button"
                          onClick={() =>
                            isSortingThisDriver
                              ? setSortingDriverKey(null)
                              : openUchalSortPanel(grp)
                          }
                          className="w-full bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          <Wallet className="w-4 h-4 shrink-0" />
                          <span>
                            {isSortingThisDriver
                              ? "सेटल बॉक्स बंद करा"
                              : "पगाराशिवाय वेगळी उचल सेटल (Sort) करा"}
                          </span>
                        </button>

                        {isSortingThisDriver && (
                          <form
                            onSubmit={(e) => handleConfirmUchalSort(e, grp)}
                            className="mt-3 p-4 rounded-2xl bg-slate-950 border border-amber-500/45 space-y-3.5"
                          >
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                              <h5 className="text-sm font-bold text-amber-300">
                                उचल हिशोब सेटल करा ({grp.name})
                              </h5>
                              <button
                                type="button"
                                onClick={() => setSortingDriverKey(null)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {sortError && (
                              <p className="text-xs font-medium text-red-300 bg-red-500/15 border border-red-500/30 rounded-lg p-2.5">
                                {sortError}
                              </p>
                            )}

                            <div className="flex items-center justify-between gap-2 bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                              <span className="text-xs text-slate-300">
                                एकूण बाकी उचल:{" "}
                                <strong className="text-rose-400">
                                  ₹
                                  {grp.pendingUchalTotal.toLocaleString(
                                    "en-IN"
                                  )}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSortUchalAmount(
                                    String(grp.pendingUchalTotal)
                                  )
                                }
                                className="text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg cursor-pointer"
                              >
                                पूर्ण उचल सेटल करा
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-200 mb-1">
                                  किती उचल सेटल करायची? (₹)
                                </label>
                                <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 focus-within:border-amber-400">
                                  <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
                                  <input
                                    type="number"
                                    min="1"
                                    placeholder="रक्कम टाका"
                                    value={sortUchalAmount}
                                    onChange={(e) =>
                                      setSortUchalAmount(e.target.value)
                                    }
                                    className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                                  />
                                  <VoiceMicButton
                                    fieldId={`sortAmt-${grp.key}`}
                                    activeMicField={activeMicField}
                                    setActiveMicField={setActiveMicField}
                                    isNumeric={true}
                                    onError={setSortError}
                                    onTranscript={(digits) =>
                                      setSortUchalAmount(digits)
                                    }
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-200 mb-1">
                                  सेटल केल्याची तारीख
                                </label>
                                <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 focus-within:border-amber-400">
                                  <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                                  <input
                                    type="date"
                                    value={sortUchalDate}
                                    onChange={(e) =>
                                      setSortUchalDate(e.target.value)
                                    }
                                    className="w-full bg-transparent text-sm text-white focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                                उचल कशी सेटल केली?
                              </label>
                              <div className="space-y-2">
                                {uchalSortReasons.map((reason) => (
                                  <button
                                    key={reason}
                                    type="button"
                                    onClick={() => setSortUchalReason(reason)}
                                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                      sortUchalReason === reason
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400"
                                        : "bg-slate-900 text-slate-300 border-slate-800"
                                    }`}
                                  >
                                    {reason}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <input
                              type="text"
                              placeholder="अजून टीप (ऐच्छिक)"
                              value={sortUchalNote}
                              onChange={(e) => setSortUchalNote(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                            />

                            <button
                              type="submit"
                              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm py-3 rounded-xl transition cursor-pointer"
                            >
                              उचल सेटल जतन करा
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Date-wise Records List for this Driver */}
                    <div className="p-4 space-y-3">
                      {grp.records.map((rec, i) => {
                        const isUchal = rec.paymentType === "उचल";
                        const isPagar = rec.paymentType === "पगार";
                        const uchalInfo = isUchal ? getUchalMetrics(rec) : null;
                        const adjustedAmt = Number(rec.uchalAdjusted || 0);
                        const netPaidAmt = Number(
                          rec.netCashPaid !== undefined
                            ? rec.netCashPaid
                            : rec.amount || 0
                        );

                        return (
                          <div
                            key={rec.id || i}
                            className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-white flex flex-wrap items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                  <span>
                                    {formatMarathiDateOnly(
                                      rec.paymentDate || rec.createdAt
                                    )}
                                  </span>
                                  <span
                                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                      isPagar
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : isUchal
                                        ? "bg-amber-500/20 text-amber-300"
                                        : "bg-sky-500/20 text-sky-300"
                                    }`}
                                  >
                                    {rec.paymentType || "पेमेंट"}
                                  </span>
                                </p>

                                {rec.note && (
                                  <p className="text-xs text-slate-400 mt-1">
                                    {rec.note}
                                  </p>
                                )}
                              </div>

                              <span className="text-base font-extrabold text-white shrink-0">
                                ₹{Number(rec.amount || 0).toLocaleString("en-IN")}
                              </span>
                            </div>

                            {/* Pagar Uchal-Adjustment Breakdown */}
                            {isPagar && adjustedAmt > 0 && (
                              <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="text-amber-300 font-semibold">
                                  उचल वजा: ₹
                                  {adjustedAmt.toLocaleString("en-IN")}
                                </span>
                                <span className="text-emerald-400 font-bold">
                                  हातात दिलेला पगार: ₹
                                  {netPaidAmt.toLocaleString("en-IN")}
                                </span>
                              </div>
                            )}

                            {isPagar && rec.uchalSkipped && (
                              <p className="text-[11px] text-sky-300 bg-sky-500/10 border border-sky-500/20 rounded-lg px-2.5 py-1.5">
                                उचल तशीच बाकी ठेवली • पूर्ण पगार हातात दिला
                              </p>
                            )}

                            {/* Uchal Status & Settlement History */}
                            {isUchal && uchalInfo && (
                              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                  {uchalInfo.remaining === 0 ? (
                                    <span className="font-bold text-emerald-400 flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      उचल पूर्ण सेटल झाली
                                    </span>
                                  ) : (
                                    <span className="font-bold text-rose-400">
                                      अजून बाकी उचल: ₹
                                      {uchalInfo.remaining.toLocaleString(
                                        "en-IN"
                                      )}
                                    </span>
                                  )}

                                  {uchalInfo.settled > 0 && (
                                    <span className="text-[11px] font-semibold text-amber-300">
                                      वजा झाले: ₹
                                      {uchalInfo.settled.toLocaleString(
                                        "en-IN"
                                      )}
                                    </span>
                                  )}
                                </div>

                                {uchalInfo.history.length > 0 && (
                                  <div className="bg-slate-900 rounded-lg p-2.5 space-y-1">
                                    <p className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                                      <History className="w-3 h-3 text-emerald-400" />
                                      उचल सेटलमेंट तपशील:
                                    </p>
                                    {uchalInfo.history.map((h, hIdx) => (
                                      <div
                                        key={hIdx}
                                        className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-200"
                                      >
                                        <span>
                                          • {formatMarathiDateOnly(h.settledAt)} —{" "}
                                          <strong className="text-emerald-300">
                                            {h.reason}
                                          </strong>
                                          {h.note ? ` (${h.note})` : ""}
                                        </span>
                                        <span className="font-bold text-emerald-400">
                                          ₹
                                          {Number(h.amount || 0).toLocaleString(
                                            "en-IN"
                                          )}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: सगळा खर्चाचा तपशील (MONTHLY SORTED CATEGORY REPORT)          */}
      {/* =================================================================== */}
      {activeTab === "all-expenses" && (
        <div className="space-y-5">
          {/* Month Selector Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-400" />
              महिना निवडा (मासिक खर्चाचा तपशील):
            </p>
            <div className="flex flex-wrap gap-2">
              {availableMonths.map((mk) => (
                <button
                  key={mk}
                  type="button"
                  onClick={() => setSelectedMonth(mk)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    selectedMonth === mk
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-slate-950 text-slate-300 border-slate-800"
                  }`}
                >
                  {formatMarathiMonth(mk)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedMonth("all")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  selectedMonth === "all"
                    ? "bg-emerald-500 text-slate-950 border-emerald-400"
                    : "bg-slate-950 text-slate-300 border-slate-800"
                }`}
              >
                सर्व महिने
              </button>
            </div>
          </div>

          {/* Grand Monthly Summary Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <p className="text-xs text-slate-400">
                निवडलेला कालावधी:{" "}
                <strong className="text-white">
                  {selectedMonth === "all"
                    ? "सर्व महिने"
                    : formatMarathiMonth(selectedMonth)}
                </strong>
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                एकूण खर्च: ₹{grandMonthlyTotal.toLocaleString("en-IN")}
              </h3>
            </div>

            {/* Sorted Category-Wise Totals Grid */}
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2.5">
                प्रकारानुसार वेगळा खर्च:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
                  <p className="text-xs font-semibold text-amber-300">डिझेल</p>
                  <p className="text-lg font-extrabold text-amber-400 mt-0.5">
                    ₹{dieselTotal.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-300">टोल</p>
                  <p className="text-lg font-extrabold text-white mt-0.5">
                    ₹{tollTotal.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    दुरुस्ती / पंक्चर
                  </p>
                  <p className="text-lg font-extrabold text-white mt-0.5">
                    ₹{repairTotal.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    इतर खर्च
                  </p>
                  <p className="text-lg font-extrabold text-white mt-0.5">
                    ₹{otherTotal.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-3">
                  <p className="text-xs font-semibold text-sky-300">
                    ड्रायव्हर पगार / भत्ता (हातात दिले)
                  </p>
                  <p className="text-lg font-extrabold text-sky-400 mt-0.5">
                    ₹{monthlyNetCashSalaryAllowance.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
                  <p className="text-xs font-semibold text-emerald-300">
                    दिलेली उचल (Advance)
                  </p>
                  <p className="text-lg font-extrabold text-emerald-400 mt-0.5">
                    ₹{monthlyUchalGiven.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>

            {/* Pending Uchal Highlight Strip */}
            {totalPendingUchalAllDrivers > 0 && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs font-bold text-rose-300">
                  सर्व ड्रायव्हरची एकूण बाकी उचल (अजून सेटल बाकी):
                </span>
                <span className="text-base font-extrabold text-rose-400">
                  ₹{totalPendingUchalAllDrivers.toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {/* Who Paid Vehicle Expenses Split */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div className="bg-sky-500/10 border border-sky-500/25 rounded-xl p-3">
                <p className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  मालकाने दिलेला खर्च
                </p>
                <p className="text-lg font-extrabold text-sky-400 mt-1">
                  ₹{ownerPaidVehicleExp.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3">
                <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  ड्रायव्हरने दिलेला खर्च
                </p>
                <p className="text-lg font-extrabold text-emerald-400 mt-1">
                  ₹{driverPaidVehicleExp.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>

          {/* Filter Pills for Individual Expense Entries */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: `सर्व नोंदी (${monthlyExpenses.length})` },
              { id: "डिझेल", label: "डिझेल" },
              { id: "टोल", label: "टोल" },
              { id: "दुरुस्ती / पंक्चर", label: "दुरुस्ती" },
              { id: "इतर खर्च", label: "इतर" },
              { id: "driver", label: "ड्रायव्हरने दिले" },
              { id: "owner", label: "मालकाने दिले" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setDetailFilter(btn.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  detailFilter === btn.id
                    ? "bg-amber-500 text-slate-950 border-amber-400"
                    : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Filtered Expense Entries List */}
          {visibleExpenseItems.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <Fuel className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-300">
                या महिन्यात या प्रकारची खर्च नोंद नाही
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleExpenseItems.map((exp, idx) => {
                const isOwner = exp.paidBy === "owner";
                return (
                  <div
                    key={exp.id || idx}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                          <Fuel className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-white">
                            {exp.category || "खर्च"}
                          </h4>
                          <p className="text-xs text-slate-400">
                            नोंद: {exp.driverName || "ड्रायव्हर"}
                          </p>
                        </div>
                      </div>

                      <p className="text-xl font-extrabold text-amber-400 shrink-0">
                        ₹{Number(exp.amount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-bold ${
                        isOwner
                          ? "bg-sky-500/10 border-sky-500/30 text-sky-300"
                          : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      }`}
                    >
                      <span>पैसे कोणी दिले:</span>
                      <span>
                        {isOwner ? "मालक (Owner)" : "ड्रायव्हर (Driver)"}
                      </span>
                    </div>

                    {exp.details && (
                      <p className="text-xs text-slate-300 bg-slate-950 rounded-xl px-3 py-2 flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>{exp.details}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-end text-[11px] text-slate-500 gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatMarathiDateTime(exp.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}