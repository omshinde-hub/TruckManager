// import { useState, useEffect, useRef } from "react";
// import {
//   collection,
//   doc,
//   updateDoc,
//   onSnapshot,
//   serverTimestamp,
// } from "firebase/firestore";
// import { db } from "../firebase";
// import {
//   ArrowLeft,
//   CheckCircle2,
//   AlertCircle,
//   Search,
//   Phone,
//   Calendar,
//   Clock,
//   FileText,
//   Route,
//   ChevronDown,
//   ChevronUp,
//   MessageCircle,
//   User,
//   IndianRupee,
//   Wallet,
//   X,
//   Mic,
//   History,
//   Truck,
//   ShieldCheck,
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

// // Safely extract date from either Driver or Owner trip document
// function getTripDate(trip) {
//   return (
//     trip?.createdAt ||
//     trip?.serverCreatedAt ||
//     trip?.timestamp ||
//     trip?.date ||
//     null
//   );
// }

// // Safely extract paid amount across Driver & Owner schemas
// function getTripPaidAmount(trip) {
//   if (trip?.paidAmount !== undefined && trip?.paidAmount !== null) {
//     return Number(trip.paidAmount) || 0;
//   }
//   if (
//     trip?.partialPaidAmount !== undefined &&
//     trip?.partialPaidAmount !== null
//   ) {
//     return Number(trip.partialPaidAmount) || 0;
//   }
//   if (trip?.jamaAmount !== undefined && trip?.jamaAmount !== null) {
//     return Number(trip.jamaAmount) || 0;
//   }
//   if (trip?.paymentStatus === "jama" && trip?.amount !== undefined) {
//     return Number(trip.amount) || 0;
//   }
//   return 0;
// }

// // Safely extract pending amount across Driver & Owner schemas
// function getTripPendingAmount(trip) {
//   if (trip?.pendingAmount !== undefined && trip?.pendingAmount !== null) {
//     return Number(trip.pendingAmount) || 0;
//   }
//   if (trip?.bakiAmount !== undefined && trip?.bakiAmount !== null) {
//     return Number(trip.bakiAmount) || 0;
//   }
//   if (trip?.paymentStatus === "baki" && trip?.amount !== undefined) {
//     return Number(trip.amount) || 0;
//   }
//   return 0;
// }

// // Identify whether trip was saved by Owner or Driver
// function getTripRole(trip) {
//   if (trip?.addedByRole === "owner") return "owner";
//   if ((trip?.driverName || "").includes("(मालक)")) return "owner";
//   return "driver";
// }

// function getAddedByDisplay(trip) {
//   const role = getTripRole(trip);
//   const rawName = (trip?.driverName || "").trim();
//   if (role === "owner") {
//     if (!rawName) return "मालक";
//     return rawName.replace(/\s*\(मालक\)\s*$/, "");
//   }
//   return rawName || "ड्रायव्हर";
// }

// function formatMarathiDate(val) {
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

// // Extract normalized installment history for a single trip
// function getTripInstallments(trip) {
//   if (Array.isArray(trip.paymentHistory) && trip.paymentHistory.length > 0) {
//     return trip.paymentHistory;
//   }
//   const initialPaid = getTripPaidAmount(trip);
//   if (initialPaid > 0) {
//     return [
//       {
//         amount: initialPaid,
//         paidAt: getTripDate(trip),
//         label:
//           trip.paymentStatus === "nimbaki"
//             ? "सुरुवातीची निमबाकी जमा"
//             : "सुरुवातीची जमा",
//       },
//     ];
//   }
//   return [];
// }

// // Reusable Voice-to-Text Mic Button for numeric settlement input
// function NumericMicButton({ onTranscript, onError }) {
//   const recognitionRef = useRef(null);
//   const [listening, setListening] = useState(false);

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

//   const handleClick = () => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       onError("तुमच्या मोबाईल ब्राउझरमध्ये व्हॉइस टायपिंग सपोर्ट नाही.");
//       return;
//     }

//     if (listening && recognitionRef.current) {
//       try {
//         recognitionRef.current.stop();
//       } catch (e) {
//         // Ignore
//       }
//       setListening(false);
//       return;
//     }

//     onError("");
//     const recognition = new SpeechRecognition();
//     recognition.lang = "mr-IN";
//     recognition.interimResults = false;
//     recognition.maxAlternatives = 1;

//     recognition.onstart = () => setListening(true);
//     recognition.onresult = (event) => {
//       const spoken = event.results[0][0].transcript || "";
//       const digits = spoken.replace(/\D/g, "");
//       if (digits) {
//         onTranscript(digits);
//       } else {
//         onError("आवाजातून रक्कम समजली नाही, कृपया पुन्हा बोला.");
//       }
//     };
//     recognition.onerror = () => setListening(false);
//     recognition.onend = () => setListening(false);

//     recognitionRef.current = recognition;
//     try {
//       recognition.start();
//     } catch (e) {
//       setListening(false);
//     }
//   };

//   return (
//     <button
//       type="button"
//       onClick={handleClick}
//       title="बोलून रक्कम टाका"
//       className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
//         listening
//           ? "bg-red-500 text-white animate-pulse"
//           : "bg-slate-800 hover:bg-slate-700 text-emerald-400"
//       }`}
//     >
//       <Mic className="w-4 h-4" />
//     </button>
//   );
// }

// // Role badge showing whether trip was entered by Driver or Owner
// function AddedByBadge({ trip }) {
//   const role = getTripRole(trip);
//   const name = getAddedByDisplay(trip);

//   if (role === "owner") {
//     return (
//       <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30">
//         <ShieldCheck className="w-3 h-3 text-sky-400 shrink-0" />
//         मालक नोंद: {name}
//       </span>
//     );
//   }

//   return (
//     <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30">
//       <Truck className="w-3 h-3 text-purple-400 shrink-0" />
//       ड्रायव्हर नोंद: {name}
//     </span>
//   );
// }

// export default function AllTrips({ user, onBack }) {
//   const [activeTab, setActiveTab] = useState("pending"); // "pending" | "paid" | "all"
//   const [searchQuery, setSearchQuery] = useState("");
//   const [expandedCustomer, setExpandedCustomer] = useState(null);

//   // Settlement box state for a specific customer
//   const [settlingCustomerKey, setSettlingCustomerKey] = useState(null);
//   const [receivedNow, setReceivedNow] = useState("");
//   const [extraRemainingBaki, setExtraRemainingBaki] = useState("");
//   const [settleNote, setSettleNote] = useState("");
//   const [settleError, setSettleError] = useState("");
//   const [settleSuccess, setSettleSuccess] = useState("");
//   const [isSavingSettlement, setIsSavingSettlement] = useState(false);

//   const [trips, setTrips] = useState(() =>
//     readCachedArray("owner_cached_trips")
//   );

//   // Real-time Firestore listener reading ALL trips (both Driver + Owner)
//   useEffect(() => {
//     const unsub = onSnapshot(
//       collection(db, "trips"),
//       (snap) => {
//         const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         setTrips(list);
//         localStorage.setItem("owner_cached_trips", JSON.stringify(list));
//       },
//       (err) => {
//         console.error("Trips listener error:", err);
//         if (err.code === "permission-denied") {
//           setSettleError(
//             "Firebase Permission Denied: Firestore Rules मध्ये read/write परवानगी सुरू करा."
//           );
//         }
//       }
//     );

//     return () => unsub();
//   }, []);

//   // Sort all trips newest first
//   const sortedTrips = [...trips].sort((a, b) => {
//     const da = parseDateValue(getTripDate(a))?.getTime() || 0;
//     const dbTime = parseDateValue(getTripDate(b))?.getTime() || 0;
//     return dbTime - da;
//   });

//   // Split trips into Paid (पेमेंट पूर्ण) vs Pending (बाकी / निमबाकी)
//   const paidTripsList = sortedTrips.filter((t) => {
//     const pendingAmt = getTripPendingAmount(t);
//     return t.paymentStatus === "jama" && pendingAmt === 0;
//   });

//   const pendingTripsList = sortedTrips.filter((t) => {
//     const pendingAmt = getTripPendingAmount(t);
//     return (
//       t.paymentStatus === "baki" ||
//       t.paymentStatus === "nimbaki" ||
//       pendingAmt > 0
//     );
//   });

//   // Group Paid Trips by Customer Mobile (Bill History View)
//   const paidCustomersMap = new Map();
//   paidTripsList.forEach((trip) => {
//     const key = trip.customerMobile || trip.customerName || trip.id || "unknown";
//     if (!paidCustomersMap.has(key)) {
//       paidCustomersMap.set(key, {
//         key,
//         name: trip.customerName || "ग्राहक",
//         mobile: trip.customerMobile || "",
//         trips: [],
//         totalPaid: 0,
//       });
//     }
//     const group = paidCustomersMap.get(key);
//     group.trips.push(trip);
//     group.totalPaid += getTripPaidAmount(trip);
//   });

//   // Group Pending Trips by Customer Mobile (Baki View with Installment History)
//   const pendingCustomersMap = new Map();
//   pendingTripsList.forEach((trip) => {
//     const key = trip.customerMobile || trip.customerName || trip.id || "unknown";
//     if (!pendingCustomersMap.has(key)) {
//       pendingCustomersMap.set(key, {
//         key,
//         name: trip.customerName || "ग्राहक",
//         mobile: trip.customerMobile || "",
//         trips: [],
//         totalPending: 0,
//         totalPaidSoFar: 0,
//         installments: [],
//         hasUnpricedNimbaki: false,
//       });
//     }
//     const group = pendingCustomersMap.get(key);
//     group.trips.push(trip);

//     const pendingAmt = getTripPendingAmount(trip);
//     const paidAmt = getTripPaidAmount(trip);

//     group.totalPending += pendingAmt;
//     group.totalPaidSoFar += paidAmt;

//     const tripInst = getTripInstallments(trip);
//     tripInst.forEach((inst) => {
//       group.installments.push({
//         ...inst,
//         tripId: trip.id,
//       });
//     });

//     if (
//       (trip.paymentStatus === "nimbaki" || trip.paymentStatus === "baki") &&
//       pendingAmt === 0
//     ) {
//       group.hasUnpricedNimbaki = true;
//     }
//   });

//   // Sort customer installments chronologically
//   pendingCustomersMap.forEach((group) => {
//     group.installments.sort((a, b) => {
//       const da = parseDateValue(a.paidAt)?.getTime() || 0;
//       const dbTime = parseDateValue(b.paidAt)?.getTime() || 0;
//       return da - dbTime;
//     });
//   });

//   const query = searchQuery.trim().toLowerCase();

//   const matchesSearchCustomer = (c) =>
//     !query ||
//     c.name.toLowerCase().includes(query) ||
//     c.mobile.includes(query) ||
//     c.trips.some((t) => (t.driverName || "").toLowerCase().includes(query));

//   const filteredPaidCustomers = Array.from(paidCustomersMap.values()).filter(
//     matchesSearchCustomer
//   );

//   const filteredPendingCustomers = Array.from(
//     pendingCustomersMap.values()
//   ).filter(matchesSearchCustomer);

//   const filteredAllTrips = sortedTrips.filter(
//     (t) =>
//       !query ||
//       (t.customerName || "").toLowerCase().includes(query) ||
//       (t.customerMobile || "").includes(query) ||
//       (t.driverName || "").toLowerCase().includes(query) ||
//       (t.extraInfo || "").toLowerCase().includes(query)
//   );

//   const grandTotalPending = Array.from(pendingCustomersMap.values()).reduce(
//     (sum, c) => sum + c.totalPending,
//     0
//   );

//   // Toggle pending customer bill dropdown cleanly
//   const togglePendingCustomer = (custKey) => {
//     const targetId = `pending-${custKey}`;
//     if (expandedCustomer === targetId) {
//       setExpandedCustomer(null);
//       if (settlingCustomerKey === custKey) {
//         setSettlingCustomerKey(null);
//       }
//     } else {
//       setExpandedCustomer(targetId);
//       setSettlingCustomerKey(null);
//       setSettleError("");
//     }
//   };

//   // Open settlement form for a customer inside the expanded bill view
//   const openSettleForm = (cust) => {
//     setSettlingCustomerKey(cust.key);
//     setReceivedNow("");
//     setExtraRemainingBaki("");
//     setSettleNote("");
//     setSettleError("");
//     setSettleSuccess("");
//   };

//   // Handle Partial or Full Settlement for a Customer
//   const handleConfirmSettlement = async (e, cust) => {
//     e.preventDefault();
//     if (isSavingSettlement) return;
//     setSettleError("");
//     setSettleSuccess("");

//     const receivedAmt = Number(receivedNow);
//     if (!receivedNow || receivedAmt <= 0) {
//       setSettleError("कृपया आता जमा झालेली योग्य रक्कम टाका.");
//       return;
//     }

//     if (
//       cust.totalPending > 0 &&
//       !cust.hasUnpricedNimbaki &&
//       receivedAmt > cust.totalPending
//     ) {
//       setSettleError(
//         `जमा रक्कम एकूण बाकीपेक्षा (₹${cust.totalPending.toLocaleString(
//           "en-IN"
//         )}) जास्त असू शकत नाही.`
//       );
//       return;
//     }

//     const nowISO = new Date().toISOString();
//     const noteText = settleNote.trim() || "हप्ता जमा";

//     // Sort customer's pending trips oldest first (FIFO distribution)
//     const oldestFirstTrips = [...cust.trips].sort((a, b) => {
//       const da = parseDateValue(getTripDate(a))?.getTime() || 0;
//       const dbTime = parseDateValue(getTripDate(b))?.getTime() || 0;
//       return da - dbTime;
//     });

//     let remainingToDistribute = receivedAmt;
//     let handledUnpricedTrip = false;
//     const updatesByTripId = new Map();

//     oldestFirstTrips.forEach((trip) => {
//       const currentPaid = getTripPaidAmount(trip);
//       const currentPending = getTripPendingAmount(trip);
//       const existingHistory = getTripInstallments(trip);

//       // Case 1: Trip has a known pending balance
//       if (currentPending > 0) {
//         if (remainingToDistribute <= 0) return;

//         const appliedHere = Math.min(remainingToDistribute, currentPending);
//         remainingToDistribute -= appliedHere;

//         const updatedPaid = currentPaid + appliedHere;
//         const updatedPending = Math.max(0, currentPending - appliedHere);
//         const updatedStatus = updatedPending === 0 ? "jama" : "nimbaki";
//         const updatedHistory = [
//           ...existingHistory,
//           {
//             amount: appliedHere,
//             paidAt: nowISO,
//             label: updatedPending === 0 ? "अंतिम जमा (पूर्ण)" : noteText,
//           },
//         ];

//         updatesByTripId.set(trip.id, {
//           paidAmount: updatedPaid,
//           pendingAmount: updatedPending,
//           paymentStatus: updatedStatus,
//           paymentHistory: updatedHistory,
//           lastSettledAt: nowISO,
//           updatedAt: serverTimestamp(),
//         });
//       }
//       // Case 2: Driver-logged "nimbaki" or "baki" without tripRate (currentPending === 0)
//       else if (
//         (trip.paymentStatus === "nimbaki" || trip.paymentStatus === "baki") &&
//         !handledUnpricedTrip &&
//         remainingToDistribute > 0
//       ) {
//         handledUnpricedTrip = true;
//         const appliedHere = remainingToDistribute;
//         remainingToDistribute = 0;

//         const manualStillBaki = Math.max(0, Number(extraRemainingBaki || 0));
//         const updatedPaid = currentPaid + appliedHere;
//         const updatedStatus = manualStillBaki === 0 ? "jama" : "nimbaki";
//         const updatedHistory = [
//           ...existingHistory,
//           {
//             amount: appliedHere,
//             paidAt: nowISO,
//             label: manualStillBaki === 0 ? "अंतिम जमा (पूर्ण)" : noteText,
//           },
//         ];

//         updatesByTripId.set(trip.id, {
//           paidAmount: updatedPaid,
//           pendingAmount: manualStillBaki,
//           paymentStatus: updatedStatus,
//           paymentHistory: updatedHistory,
//           lastSettledAt: nowISO,
//           updatedAt: serverTimestamp(),
//         });
//       }
//     });

//     if (updatesByTripId.size === 0) {
//       setSettleError("अपडेट करण्यासाठी कोणतीही वैध ट्रिप सापडली नाही.");
//       return;
//     }

//     setIsSavingSettlement(true);
//     try {
//       const writePromises = [];
//       updatesByTripId.forEach((patch, tripId) => {
//         if (tripId) {
//           writePromises.push(updateDoc(doc(db, "trips", tripId), patch));
//         }
//       });

//       if (navigator.onLine) {
//         await Promise.all(writePromises);
//       } else {
//         Promise.all(writePromises).catch((err) =>
//           console.error("Offline settlement queue error:", err)
//         );
//       }

//       const nextTrips = trips.map((t) =>
//         updatesByTripId.has(t.id) ? { ...t, ...updatesByTripId.get(t.id) } : t
//       );
//       setTrips(nextTrips);
//       localStorage.setItem("owner_cached_trips", JSON.stringify(nextTrips));

//       setSettlingCustomerKey(null);
//       setReceivedNow("");
//       setExtraRemainingBaki("");
//       setSettleNote("");
//       setSettleSuccess(
//         navigator.onLine
//           ? `₹${receivedAmt.toLocaleString(
//               "en-IN"
//             )} जमा Firebase मध्ये नोंदवले गेले! हिशोब अपडेट झाला आहे.`
//           : `₹${receivedAmt.toLocaleString(
//               "en-IN"
//             )} ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये अपडेट होईल.`
//       );
//     } catch (err) {
//       console.error("Settlement update failed:", err);
//       if (err.code === "permission-denied") {
//         setSettleError(
//           "Firebase Permission Denied: Firestore Rules तपासा, बदल सेव्ह झाला नाही."
//         );
//       } else {
//         setSettleError("हिशोब अपडेट करताना त्रुटी आली: " + err.message);
//       }
//     } finally {
//       setIsSavingSettlement(false);
//     }
//   };

//   // Build WhatsApp URL with pre-filled Marathi payment reminder
//   const getWhatsAppReminderUrl = (customer) => {
//     const cleanPhone = (customer.mobile || "").replace(/\D/g, "");
//     const formattedPhone =
//       cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

//     const tripDates = customer.trips
//       .slice(0, 3)
//       .map((t) => formatMarathiDate(getTripDate(t)))
//       .join(", ");

//     let lines = [
//       `नमस्कार ${customer.name} जी,`,
//       `तुमच्या टँकर ट्रिपच्या पेमेंटचा तपशील खालीलप्रमाणे आहे:`,
//       `• ट्रिप तारखा: ${tripDates}`,
//     ];

//     if (customer.totalPaidSoFar > 0) {
//       lines.push(
//         `• यापूर्वी जमा केलेली रक्कम: ₹${customer.totalPaidSoFar.toLocaleString(
//           "en-IN"
//         )}`
//       );
//     }

//     if (customer.totalPending > 0) {
//       lines.push(
//         `• आता एकूण बाकी रक्कम: ₹${customer.totalPending.toLocaleString(
//           "en-IN"
//         )}`
//       );
//     } else {
//       lines.push(`• उरलेली बाकी / निमबाकी रक्कम बाकी आहे.`);
//     }

//     lines.push(`कृपया उरलेले पेमेंट लवकरात लवकर करावे, ही विनंती.`);
//     lines.push(`- ${user?.name || "मालक"}`);

//     return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
//       lines.join("\n")
//     )}`;
//   };

//   return (
//     <section className="mt-6 space-y-4">
//       {/* Back Button */}
//       <button
//         type="button"
//         onClick={onBack}
//         className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
//       >
//         <ArrowLeft className="w-4 h-4" />
//         मुख्य मेनूवर जा
//       </button>

//       {/* Page Title */}
//       <div className="px-1">
//         <h2 className="text-xl font-bold text-white">
//           सर्व ट्रिप्स आणि बिल इतिहास
//         </h2>
//         <p className="text-sm text-slate-400 mt-0.5">
//           सर्व ट्रिप्स व बिलांचा हिशोब
//         </p>
//       </div>

//       {/* Settlement Success Banner */}
//       {settleSuccess && (
//         <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-sm font-medium flex items-center justify-between gap-2">
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="w-5 h-5 shrink-0" />
//             <span>{settleSuccess}</span>
//           </div>
//           <button
//             type="button"
//             onClick={() => setSettleSuccess("")}
//             className="text-emerald-300 hover:text-white cursor-pointer"
//           >
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* Global Error Banner (when settlement form is closed) */}
//       {settleError && !settlingCustomerKey && (
//         <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-sm font-medium flex items-center justify-between gap-2">
//           <span>{settleError}</span>
//           <button
//             type="button"
//             onClick={() => setSettleError("")}
//             className="text-red-300 hover:text-white cursor-pointer"
//           >
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* 3 Main Navigation Tabs */}
//       <div className="grid grid-cols-3 gap-2">
//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("pending");
//             setExpandedCustomer(null);
//             setSettlingCustomerKey(null);
//           }}
//           className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "pending"
//               ? "bg-rose-500 text-white border-rose-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <AlertCircle className="w-4 h-4 shrink-0" />
//           <span>बाकी ({pendingCustomersMap.size})</span>
//         </button>

//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("paid");
//             setExpandedCustomer(null);
//             setSettlingCustomerKey(null);
//           }}
//           className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "paid"
//               ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <CheckCircle2 className="w-4 h-4 shrink-0" />
//           <span>पूर्ण ({paidCustomersMap.size})</span>
//         </button>

//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("all");
//             setExpandedCustomer(null);
//             setSettlingCustomerKey(null);
//           }}
//           className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
//             activeTab === "all"
//               ? "bg-sky-500 text-slate-950 border-sky-400 shadow-lg"
//               : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//           }`}
//         >
//           <Route className="w-4 h-4 shrink-0" />
//           <span>सर्व ट्रिप्स ({sortedTrips.length})</span>
//         </button>
//       </div>

//       {/* Search Bar (Customer Name, Mobile Number, or Driver Name) */}
//       <div className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-sky-500">
//         <Search className="w-4 h-4 text-slate-400 shrink-0" />
//         <input
//           type="text"
//           placeholder="ग्राहक नाव, मोबाईल नंबर किंवा ड्रायव्हर शोधा..."
//           value={searchQuery}
//           onChange={(e) => setSearchQuery(e.target.value)}
//           className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
//         />
//       </div>

//       {/* =================================================================== */}
//       {/* TAB 1: PENDING PAYMENTS (BAKI) — COLLAPSIBLE "बिल पहा" + SETTLE     */}
//       {/* =================================================================== */}
//       {activeTab === "pending" && (
//         <div className="space-y-4">
//           {/* Overall Pending Summary Card */}
//           <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between">
//             <div>
//               <p className="text-xs font-semibold text-rose-300">
//                 सर्व ग्राहकांची एकूण बाकी रक्कम
//               </p>
//               <p className="text-2xl font-extrabold text-rose-400 mt-0.5">
//                 ₹{grandTotalPending.toLocaleString("en-IN")}
//               </p>
//             </div>
//             <div className="text-right">
//               <p className="text-xs text-slate-400">बाकी ग्राहक</p>
//               <p className="text-lg font-bold text-white">
//                 {pendingCustomersMap.size}
//               </p>
//             </div>
//           </div>

//           {filteredPendingCustomers.length === 0 ? (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
//               <CheckCircle2 className="w-12 h-12 text-emerald-500/50 mx-auto mb-3" />
//               <p className="text-base font-semibold text-slate-300">
//                 कोणाचेही पैसे बाकी नाहीत!
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-3.5">
//               {filteredPendingCustomers.map((cust) => {
//                 const isExpanded = expandedCustomer === `pending-${cust.key}`;
//                 const isSettling = settlingCustomerKey === cust.key;
//                 const hasValidMobile =
//                   (cust.mobile || "").replace(/\D/g, "").length >= 10;

//                 return (
//                   <div
//                     key={cust.key}
//                     className="bg-slate-900 border border-rose-500/30 rounded-2xl overflow-hidden shadow-lg"
//                   >
//                     {/* Clickable Customer Summary Header (Same style as पूर्ण -> बिल पहा) */}
//                     <button
//                       type="button"
//                       onClick={() => togglePendingCustomer(cust.key)}
//                       className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition cursor-pointer"
//                     >
//                       <div className="flex items-center gap-3.5">
//                         <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
//                           <User className="w-6 h-6 text-rose-400" />
//                         </div>
//                         <div>
//                           <h3 className="text-base sm:text-lg font-bold text-white">
//                             {cust.name}
//                           </h3>
//                           <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
//                             <Phone className="w-3 h-3 text-slate-500" />
//                             {cust.mobile ? `+91 ${cust.mobile}` : "नंबर उपलब्ध नाही"}
//                           </p>
//                           <div className="flex flex-wrap items-center gap-2 mt-2">
//                             <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
//                               बाकी ट्रिप: {cust.trips.length}
//                             </span>
//                             {cust.totalPending > 0 ? (
//                               <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30">
//                                 बाकी: ₹{cust.totalPending.toLocaleString("en-IN")}
//                               </span>
//                             ) : (
//                               <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
//                                 बाकी / निमबाकी चालू
//                               </span>
//                             )}
//                             {cust.totalPaidSoFar > 0 && (
//                               <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
//                                 जमा: ₹{cust.totalPaidSoFar.toLocaleString("en-IN")}
//                               </span>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
//                         <span className="hidden sm:inline">
//                           {isExpanded ? "लपवा" : "बिल पहा"}
//                         </span>
//                         {isExpanded ? (
//                           <ChevronUp className="w-5 h-5 text-slate-400" />
//                         ) : (
//                           <ChevronDown className="w-5 h-5 text-slate-400" />
//                         )}
//                       </div>
//                     </button>

//                     {/* Expanded Bill Details + Settle Payment Inside */}
//                     {isExpanded && (
//                       <div className="border-t border-slate-800 bg-slate-950/70 p-4 space-y-3.5">
//                         {/* Previous Installments History Strip */}
//                         {cust.totalPaidSoFar > 0 && (
//                           <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
//                             <div className="flex items-center justify-between text-xs">
//                               <span className="font-bold text-amber-300 flex items-center gap-1.5">
//                                 <History className="w-4 h-4 text-amber-400" />
//                                 यापूर्वी जमा झालेले पैसे (हप्ते):
//                               </span>
//                               <span className="font-extrabold text-emerald-400">
//                                 एकूण जमा: ₹
//                                 {cust.totalPaidSoFar.toLocaleString("en-IN")}
//                               </span>
//                             </div>

//                             {cust.installments.length > 0 && (
//                               <div className="space-y-1 pt-1 border-t border-amber-500/20">
//                                 {cust.installments.map((inst, i) => (
//                                   <div
//                                     key={i}
//                                     className="flex items-center justify-between text-xs text-slate-200"
//                                   >
//                                     <span>
//                                       • {formatMarathiDate(inst.paidAt)} (
//                                       {inst.label || "जमा"})
//                                     </span>
//                                     <span className="font-bold text-emerald-400">
//                                       + ₹
//                                       {Number(inst.amount || 0).toLocaleString(
//                                         "en-IN"
//                                       )}
//                                     </span>
//                                   </div>
//                                 ))}
//                               </div>
//                             )}
//                           </div>
//                         )}

//                         {/* Pending Trips List */}
//                         <div className="space-y-2.5">
//                           <p className="text-xs font-semibold text-rose-400">
//                             बाकी ट्रिप्सचा तपशील:
//                           </p>
//                           {cust.trips.map((trip, idx) => {
//                             const pendingAmt = getTripPendingAmount(trip);
//                             const paidAmt = getTripPaidAmount(trip);
//                             const isNimbaki = trip.paymentStatus === "nimbaki";

//                             return (
//                               <div
//                                 key={trip.id || idx}
//                                 className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2"
//                               >
//                                 <div className="flex flex-wrap items-center justify-between gap-2">
//                                   <span className="text-xs text-slate-300 flex items-center gap-1.5">
//                                     <Clock className="w-3.5 h-3.5 text-slate-400" />
//                                     {formatMarathiDateTime(getTripDate(trip))}
//                                   </span>
//                                   <span
//                                     className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${
//                                       isNimbaki
//                                         ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
//                                         : "bg-rose-500/15 text-rose-400 border-rose-500/30"
//                                     }`}
//                                   >
//                                     {isNimbaki
//                                       ? `निमबाकी (₹${paidAmt.toLocaleString(
//                                           "en-IN"
//                                         )} जमा${
//                                           pendingAmt > 0
//                                             ? ` • ₹${pendingAmt.toLocaleString(
//                                                 "en-IN"
//                                               )} बाकी`
//                                             : ""
//                                         })`
//                                       : pendingAmt > 0
//                                       ? `बाकी: ₹${pendingAmt.toLocaleString(
//                                           "en-IN"
//                                         )}`
//                                       : "बाकी नोंद"}
//                                   </span>
//                                 </div>

//                                 {trip.tripRate && (
//                                   <p className="text-xs text-slate-400">
//                                     ट्रिप दर: ₹
//                                     {Number(trip.tripRate).toLocaleString(
//                                       "en-IN"
//                                     )}
//                                   </p>
//                                 )}

//                                 {trip.extraInfo && (
//                                   <p className="text-xs text-slate-300 bg-slate-950 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
//                                     <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
//                                     <span>{trip.extraInfo}</span>
//                                   </p>
//                                 )}

//                                 <div>
//                                   <AddedByBadge trip={trip} />
//                                 </div>
//                               </div>
//                             );
//                           })}
//                         </div>

//                         {/* Action Buttons Inside Expanded Bill: Settle + WhatsApp */}
//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
//                           <button
//                             type="button"
//                             onClick={() =>
//                               isSettling
//                                 ? setSettlingCustomerKey(null)
//                                 : openSettleForm(cust)
//                             }
//                             className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md cursor-pointer"
//                           >
//                             <Wallet className="w-4 h-4 shrink-0" />
//                             <span>
//                               {isSettling ? "फॉर्म बंद करा" : "पैसे जमा करा (Settle)"}
//                             </span>
//                           </button>

//                           {hasValidMobile ? (
//                             <a
//                               href={getWhatsAppReminderUrl(cust)}
//                               target="_blank"
//                               rel="noreferrer"
//                               className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md"
//                             >
//                               <MessageCircle className="w-4 h-4 shrink-0" />
//                               <span>WhatsApp मेसेज</span>
//                             </a>
//                           ) : (
//                             <button
//                               type="button"
//                               disabled
//                               className="w-full bg-slate-800 text-slate-500 font-semibold text-xs py-3 px-3 rounded-xl cursor-not-allowed"
//                             >
//                               नंबर नाही
//                             </button>
//                           )}
//                         </div>

//                         {/* INLINE SETTLEMENT PANEL (Opens when user clicks पैसे जमा करा) */}
//                         {isSettling && (
//                           <form
//                             onSubmit={(e) => handleConfirmSettlement(e, cust)}
//                             className="p-4 rounded-2xl bg-slate-900 border border-sky-500/40 space-y-3.5"
//                           >
//                             <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
//                               <h4 className="text-sm font-bold text-sky-300">
//                                 बाकी रक्कम जमा करा ({cust.name})
//                               </h4>
//                               <button
//                                 type="button"
//                                 onClick={() => setSettlingCustomerKey(null)}
//                                 className="text-slate-400 hover:text-white cursor-pointer"
//                               >
//                                 <X className="w-4 h-4" />
//                               </button>
//                             </div>

//                             {settleError && (
//                               <p className="text-xs font-medium text-red-300 bg-red-500/15 border border-red-500/30 rounded-lg p-2.5">
//                                 {settleError}
//                               </p>
//                             )}

//                             {cust.totalPending > 0 && (
//                               <div className="flex items-center justify-between gap-2 bg-slate-950 rounded-xl p-2.5 border border-slate-800">
//                                 <span className="text-xs text-slate-300">
//                                   एकूण बाकी:{" "}
//                                   <strong className="text-rose-400">
//                                     ₹{cust.totalPending.toLocaleString("en-IN")}
//                                   </strong>
//                                 </span>
//                                 <button
//                                   type="button"
//                                   onClick={() =>
//                                     setReceivedNow(String(cust.totalPending))
//                                   }
//                                   className="text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg cursor-pointer"
//                                 >
//                                   पूर्ण रक्कम भरा (₹
//                                   {cust.totalPending.toLocaleString("en-IN")})
//                                 </button>
//                               </div>
//                             )}

//                             <div>
//                               <label className="block text-xs font-semibold text-slate-200 mb-1">
//                                 आता किती पैसे दिले? (₹)
//                               </label>
//                               <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
//                                 <IndianRupee className="w-4 h-4 text-emerald-400 shrink-0" />
//                                 <input
//                                   type="number"
//                                   min="1"
//                                   placeholder="आता मिळालेली रक्कम टाका"
//                                   value={receivedNow}
//                                   onChange={(e) => setReceivedNow(e.target.value)}
//                                   className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                                 />
//                                 <NumericMicButton
//                                   onTranscript={(digits) => setReceivedNow(digits)}
//                                   onError={setSettleError}
//                                 />
//                               </div>
//                             </div>

//                             {cust.hasUnpricedNimbaki && (
//                               <div>
//                                 <label className="block text-xs font-semibold text-amber-300 mb-1">
//                                   अजून किती पैसे बाकी राहिले आहेत? (पूर्ण दिले
//                                   असल्यास 0 ठेवा)
//                                 </label>
//                                 <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-1.5">
//                                   <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
//                                   <input
//                                     type="number"
//                                     min="0"
//                                     placeholder="0 (पूर्ण सेटल) किंवा उरलेली बाकी रक्कम"
//                                     value={extraRemainingBaki}
//                                     onChange={(e) =>
//                                       setExtraRemainingBaki(e.target.value)
//                                     }
//                                     className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                                   />
//                                 </div>
//                               </div>
//                             )}

//                             {cust.totalPending > 0 && Number(receivedNow) > 0 && (
//                               <div className="text-xs px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
//                                 <span className="text-slate-400">
//                                   या हप्त्यानंतर उरलेली बाकी:
//                                 </span>
//                                 <span
//                                   className={`font-bold ${
//                                     Math.max(
//                                       0,
//                                       cust.totalPending - Number(receivedNow)
//                                     ) === 0
//                                       ? "text-emerald-400"
//                                       : "text-rose-400"
//                                   }`}
//                                 >
//                                   {Math.max(
//                                     0,
//                                     cust.totalPending - Number(receivedNow)
//                                   ) === 0
//                                     ? "₹0 (बिल पूर्ण सेटल होईल)"
//                                     : `₹${Math.max(
//                                         0,
//                                         cust.totalPending - Number(receivedNow)
//                                       ).toLocaleString("en-IN")} बाकी राहील`}
//                                 </span>
//                               </div>
//                             )}

//                             <div>
//                               <label className="block text-xs font-medium text-slate-400 mb-1">
//                                 टीप (ऐच्छिक — उदा. रोख / PhonePe)
//                               </label>
//                               <input
//                                 type="text"
//                                 placeholder="उदा. रोख दिले / ऑनलाइन जमा"
//                                 value={settleNote}
//                                 onChange={(e) => setSettleNote(e.target.value)}
//                                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
//                               />
//                             </div>

//                             <button
//                               type="submit"
//                               disabled={isSavingSettlement}
//                               className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-sm py-3 rounded-xl transition cursor-pointer"
//                             >
//                               {isSavingSettlement
//                                 ? "अपडेट करत आहे..."
//                                 : "जमा नोंदवा व हिशोब अपडेट करा"}
//                             </button>
//                           </form>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       )}

//       {/* =================================================================== */}
//       {/* TAB 2: PAID TRIPS / CUSTOMER BILL HISTORY (INCLUDING SETTLED BILLS) */}
//       {/* =================================================================== */}
//       {activeTab === "paid" && (
//         <div className="space-y-3.5">
//           {filteredPaidCustomers.length === 0 ? (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
//               <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
//               <p className="text-base font-semibold text-slate-300">
//                 कोणत्याही पूर्ण झालेल्या ट्रिपची नोंद सापडली नाही
//               </p>
//             </div>
//           ) : (
//             filteredPaidCustomers.map((cust) => {
//               const isExpanded = expandedCustomer === `paid-${cust.key}`;
//               return (
//                 <div
//                   key={cust.key}
//                   className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg"
//                 >
//                   {/* Customer Bill Summary Header */}
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setExpandedCustomer(isExpanded ? null : `paid-${cust.key}`)
//                     }
//                     className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition cursor-pointer"
//                   >
//                     <div className="flex items-center gap-3.5">
//                       <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
//                         <User className="w-6 h-6 text-emerald-400" />
//                       </div>
//                       <div>
//                         <h3 className="text-base sm:text-lg font-bold text-white">
//                           {cust.name}
//                         </h3>
//                         <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
//                           <Phone className="w-3 h-3 text-slate-500" />
//                           {cust.mobile || "नंबर उपलब्ध नाही"}
//                         </p>
//                         <div className="flex flex-wrap items-center gap-2 mt-2">
//                           <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/25">
//                             एकूण ट्रिप: {cust.trips.length}
//                           </span>
//                           <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
//                             एकूण जमा: ₹{cust.totalPaid.toLocaleString("en-IN")}
//                           </span>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
//                       <span className="hidden sm:inline">
//                         {isExpanded ? "लपवा" : "बिल पहा"}
//                       </span>
//                       {isExpanded ? (
//                         <ChevronUp className="w-5 h-5 text-slate-400" />
//                       ) : (
//                         <ChevronDown className="w-5 h-5 text-slate-400" />
//                       )}
//                     </div>
//                   </button>

//                   {/* Expanded Bill History: All Paid Trips with Installment History */}
//                   {isExpanded && (
//                     <div className="border-t border-slate-800 bg-slate-950/70 p-4 space-y-3">
//                       <p className="text-xs font-semibold text-emerald-400">
//                         सर्व पूर्ण झालेल्या ट्रिप्सचा तपशील (बिल इतिहास):
//                       </p>

//                       {cust.trips.map((trip, idx) => {
//                         const paidAmt = getTripPaidAmount(trip);
//                         const installments = getTripInstallments(trip);

//                         return (
//                           <div
//                             key={trip.id || idx}
//                             className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2"
//                           >
//                             <div className="flex flex-wrap items-center justify-between gap-2">
//                               <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
//                                 <Calendar className="w-3.5 h-3.5 text-sky-400" />
//                                 {formatMarathiDateTime(getTripDate(trip))}
//                               </span>
//                               <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
//                                 पूर्ण जमा: ₹{paidAmt.toLocaleString("en-IN")}
//                               </span>
//                             </div>

//                             {trip.tripRate && (
//                               <p className="text-xs text-slate-400">
//                                 ट्रिप दर: ₹
//                                 {Number(trip.tripRate).toLocaleString("en-IN")}
//                               </p>
//                             )}

//                             {installments.length > 1 && (
//                               <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1">
//                                 <p className="text-[11px] font-semibold text-sky-300">
//                                   हप्त्यांनुसार जमा तपशील:
//                                 </p>
//                                 {installments.map((inst, i) => (
//                                   <div
//                                     key={i}
//                                     className="flex items-center justify-between text-[11px] text-slate-300"
//                                   >
//                                     <span>
//                                       {formatMarathiDate(inst.paidAt)} (
//                                       {inst.label || "जमा"})
//                                     </span>
//                                     <span className="font-bold text-emerald-400">
//                                       ₹
//                                       {Number(inst.amount || 0).toLocaleString(
//                                         "en-IN"
//                                       )}
//                                     </span>
//                                   </div>
//                                 ))}
//                               </div>
//                             )}

//                             {trip.extraInfo && (
//                               <p className="text-xs text-slate-200 bg-slate-950 rounded-lg px-3 py-2 flex items-start gap-1.5">
//                                 <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
//                                 <span>{trip.extraInfo}</span>
//                               </p>
//                             )}

//                             <div>
//                               <AddedByBadge trip={trip} />
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   )}
//                 </div>
//               );
//             })
//           )}
//         </div>
//       )}

//       {/* =================================================================== */}
//       {/* TAB 3: ALL TRIPS FEED (COMBINED CHRONOLOGICAL LIST)                 */}
//       {/* =================================================================== */}
//       {activeTab === "all" && (
//         <div className="space-y-3">
//           {filteredAllTrips.length === 0 ? (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
//               <Route className="w-12 h-12 text-slate-600 mx-auto mb-3" />
//               <p className="text-base font-semibold text-slate-300">
//                 कोणतीही ट्रिप नोंद सापडली नाही
//               </p>
//             </div>
//           ) : (
//             filteredAllTrips.map((trip, idx) => {
//               const paidAmt = getTripPaidAmount(trip);
//               const pendingAmt = getTripPendingAmount(trip);
//               const isPaid =
//                 trip.paymentStatus === "jama" && pendingAmt === 0;
//               const isNimbaki = trip.paymentStatus === "nimbaki";

//               return (
//                 <div
//                   key={trip.id || idx}
//                   className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-md"
//                 >
//                   {/* Top Row: Customer Info + Payment Badge */}
//                   <div className="flex items-start justify-between gap-2">
//                     <div>
//                       <h3 className="text-base font-bold text-white">
//                         {trip.customerName || "ग्राहक"}
//                       </h3>
//                       <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
//                         <Phone className="w-3 h-3 text-slate-500" />
//                         {trip.customerMobile || "नंबर नाही"}
//                       </p>
//                     </div>

//                     <span
//                       className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
//                         isPaid
//                           ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
//                           : isNimbaki
//                           ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
//                           : "bg-rose-500/15 text-rose-400 border-rose-500/30"
//                       }`}
//                     >
//                       {isPaid
//                         ? `पूर्ण जमा: ₹${paidAmt.toLocaleString("en-IN")}`
//                         : isNimbaki
//                         ? `निमबाकी (₹${paidAmt.toLocaleString("en-IN")} जमा${
//                             pendingAmt > 0
//                               ? ` • ₹${pendingAmt.toLocaleString("en-IN")} बाकी`
//                               : ""
//                           })`
//                         : pendingAmt > 0
//                         ? `बाकी: ₹${pendingAmt.toLocaleString("en-IN")}`
//                         : "बाकी नोंद"}
//                     </span>
//                   </div>

//                   {/* Date + Rate Row */}
//                   <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
//                     <span className="flex items-center gap-1.5">
//                       <Calendar className="w-3.5 h-3.5 text-sky-400" />
//                       {formatMarathiDateTime(getTripDate(trip))}
//                     </span>

//                     {trip.tripRate && (
//                       <span className="font-semibold text-slate-300">
//                         दर: ₹{Number(trip.tripRate).toLocaleString("en-IN")}
//                       </span>
//                     )}
//                   </div>

//                   {/* Extra Info */}
//                   {trip.extraInfo && (
//                     <p className="text-xs text-slate-200 bg-slate-950 rounded-lg px-3 py-2 flex items-start gap-1.5">
//                       <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
//                       <span>{trip.extraInfo}</span>
//                     </p>
//                   )}

//                   {/* Added By Role Badge (Driver vs Owner) */}
//                   <div className="pt-0.5">
//                     <AddedByBadge trip={trip} />
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>
//       )}
//     </section>
//   );
// }


import { useState, useEffect, useRef } from "react";
import {
  collection,
  doc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Search,
  Phone,
  Calendar,
  Clock,
  FileText,
  Route,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  User,
  IndianRupee,
  Wallet,
  X,
  Mic,
  History,
  Truck,
  ShieldCheck,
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

// Safely extract date from either Driver or Owner trip document
function getTripDate(trip) {
  return (
    trip?.createdAt ||
    trip?.serverCreatedAt ||
    trip?.timestamp ||
    trip?.date ||
    null
  );
}

// Safely extract paid amount across Driver & Owner schemas
function getTripPaidAmount(trip) {
  if (trip?.paidAmount !== undefined && trip?.paidAmount !== null) {
    return Number(trip.paidAmount) || 0;
  }
  if (
    trip?.partialPaidAmount !== undefined &&
    trip?.partialPaidAmount !== null
  ) {
    return Number(trip.partialPaidAmount) || 0;
  }
  if (trip?.jamaAmount !== undefined && trip?.jamaAmount !== null) {
    return Number(trip.jamaAmount) || 0;
  }
  if (trip?.paymentStatus === "jama" && trip?.amount !== undefined) {
    return Number(trip.amount) || 0;
  }
  return 0;
}

// Safely extract pending amount across Driver & Owner schemas
function getTripPendingAmount(trip) {
  if (trip?.pendingAmount !== undefined && trip?.pendingAmount !== null) {
    return Number(trip.pendingAmount) || 0;
  }
  if (trip?.bakiAmount !== undefined && trip?.bakiAmount !== null) {
    return Number(trip.bakiAmount) || 0;
  }
  if (trip?.paymentStatus === "baki" && trip?.amount !== undefined) {
    return Number(trip.amount) || 0;
  }
  return 0;
}

// Identify whether trip was saved by Owner or Driver
function getTripRole(trip) {
  if (trip?.addedByRole === "owner") return "owner";
  if ((trip?.driverName || "").includes("(मालक)")) return "owner";
  return "driver";
}

function getAddedByDisplay(trip) {
  const role = getTripRole(trip);
  const rawName = (trip?.driverName || "").trim();
  if (role === "owner") {
    if (!rawName) return "मालक";
    return rawName.replace(/\s*\(मालक\)\s*$/, "");
  }
  return rawName || "ड्रायव्हर";
}

function formatMarathiDate(val) {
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

// Extract normalized installment history for a single trip
function getTripInstallments(trip) {
  if (Array.isArray(trip.paymentHistory) && trip.paymentHistory.length > 0) {
    return trip.paymentHistory;
  }
  const initialPaid = getTripPaidAmount(trip);
  if (initialPaid > 0) {
    return [
      {
        amount: initialPaid,
        paidAt: getTripDate(trip),
        label:
          trip.paymentStatus === "nimbaki"
            ? "सुरुवातीची निमबाकी जमा"
            : "सुरुवातीची जमा",
      },
    ];
  }
  return [];
}

// Reusable Voice-to-Text Mic Button for numeric settlement input
function NumericMicButton({ onTranscript, onError }) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);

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

  const handleClick = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError("तुमच्या मोबाईल ब्राउझरमध्ये व्हॉइस टायपिंग सपोर्ट नाही.");
      return;
    }

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore
      }
      setListening(false);
      return;
    }

    onError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "mr-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript || "";
      const digits = spoken.replace(/\D/g, "");
      if (digits) {
        onTranscript(digits);
      } else {
        onError("आवाजातून रक्कम समजली नाही, कृपया पुन्हा बोला.");
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      setListening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="बोलून रक्कम टाका"
      className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
        listening
          ? "bg-red-500 text-white animate-pulse"
          : "bg-slate-800 hover:bg-slate-700 text-emerald-400"
      }`}
    >
      <Mic className="w-4 h-4" />
    </button>
  );
}

// Role badge showing whether trip was entered by Driver or Owner
function AddedByBadge({ trip }) {
  const role = getTripRole(trip);
  const name = getAddedByDisplay(trip);

  if (role === "owner") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30">
        <ShieldCheck className="w-3 h-3 text-sky-400 shrink-0" />
        मालक नोंद: {name}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30">
      <Truck className="w-3 h-3 text-purple-400 shrink-0" />
      ड्रायव्हर नोंद: {name}
    </span>
  );
}

export default function AllTrips({ user, onBack }) {
  const [activeTab, setActiveTab] = useState("pending"); // "pending" | "paid" | "all"
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCustomer, setExpandedCustomer] = useState(null);

  // Settlement box state for a specific customer
  const [settlingCustomerKey, setSettlingCustomerKey] = useState(null);
  const [receivedNow, setReceivedNow] = useState("");
  const [extraRemainingBaki, setExtraRemainingBaki] = useState("");
  const [settleNote, setSettleNote] = useState("");
  const [settleError, setSettleError] = useState("");
  const [settleSuccess, setSettleSuccess] = useState("");
  const [isSavingSettlement, setIsSavingSettlement] = useState(false);

  const [trips, setTrips] = useState(() =>
    readCachedArray("owner_cached_trips")
  );

  // Real-time Firestore listener reading ALL trips (both Driver + Owner)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "trips"),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTrips(list);
        localStorage.setItem("owner_cached_trips", JSON.stringify(list));
      },
      (err) => {
        console.error("Trips listener error:", err);
        if (err.code === "permission-denied") {
          setSettleError(
            "Firebase Permission Denied: Firestore Rules मध्ये read/write परवानगी सुरू करा."
          );
        }
      }
    );

    return () => unsub();
  }, []);

  // Sort all trips newest first
  const sortedTrips = [...trips].sort((a, b) => {
    const da = parseDateValue(getTripDate(a))?.getTime() || 0;
    const dbTime = parseDateValue(getTripDate(b))?.getTime() || 0;
    return dbTime - da;
  });

  // Split trips into Paid (पेमेंट पूर्ण) vs Pending (बाकी / निमबाकी)
  const paidTripsList = sortedTrips.filter((t) => {
    const pendingAmt = getTripPendingAmount(t);
    return t.paymentStatus === "jama" && pendingAmt === 0;
  });

  const pendingTripsList = sortedTrips.filter((t) => {
    const pendingAmt = getTripPendingAmount(t);
    return (
      t.paymentStatus === "baki" ||
      t.paymentStatus === "nimbaki" ||
      pendingAmt > 0
    );
  });

  // Group Paid Trips by Customer Mobile (Bill History View)
  const paidCustomersMap = new Map();
  paidTripsList.forEach((trip) => {
    const key = trip.customerMobile || trip.customerName || trip.id || "unknown";
    if (!paidCustomersMap.has(key)) {
      paidCustomersMap.set(key, {
        key,
        name: trip.customerName || "ग्राहक",
        mobile: trip.customerMobile || "",
        trips: [],
        totalPaid: 0,
      });
    }
    const group = paidCustomersMap.get(key);
    group.trips.push(trip);
    group.totalPaid += getTripPaidAmount(trip);
  });

  // Group Pending Trips by Customer Mobile (Baki View with Installment History)
  const pendingCustomersMap = new Map();
  pendingTripsList.forEach((trip) => {
    const key = trip.customerMobile || trip.customerName || trip.id || "unknown";
    if (!pendingCustomersMap.has(key)) {
      pendingCustomersMap.set(key, {
        key,
        name: trip.customerName || "ग्राहक",
        mobile: trip.customerMobile || "",
        trips: [],
        totalPending: 0,
        totalPaidSoFar: 0,
        installments: [],
        hasUnpricedNimbaki: false,
      });
    }
    const group = pendingCustomersMap.get(key);
    group.trips.push(trip);

    const pendingAmt = getTripPendingAmount(trip);
    const paidAmt = getTripPaidAmount(trip);

    group.totalPending += pendingAmt;
    group.totalPaidSoFar += paidAmt;

    const tripInst = getTripInstallments(trip);
    tripInst.forEach((inst) => {
      group.installments.push({
        ...inst,
        tripId: trip.id,
      });
    });

    if (
      (trip.paymentStatus === "nimbaki" || trip.paymentStatus === "baki") &&
      pendingAmt === 0
    ) {
      group.hasUnpricedNimbaki = true;
    }
  });

  // Sort customer installments chronologically
  pendingCustomersMap.forEach((group) => {
    group.installments.sort((a, b) => {
      const da = parseDateValue(a.paidAt)?.getTime() || 0;
      const dbTime = parseDateValue(b.paidAt)?.getTime() || 0;
      return da - dbTime;
    });
  });

  const query = searchQuery.trim().toLowerCase();

  const matchesSearchCustomer = (c) =>
    !query ||
    c.name.toLowerCase().includes(query) ||
    c.mobile.includes(query) ||
    c.trips.some((t) => (t.driverName || "").toLowerCase().includes(query));

  const filteredPaidCustomers = Array.from(paidCustomersMap.values()).filter(
    matchesSearchCustomer
  );

  const filteredPendingCustomers = Array.from(
    pendingCustomersMap.values()
  ).filter(matchesSearchCustomer);

  const filteredAllTrips = sortedTrips.filter(
    (t) =>
      !query ||
      (t.customerName || "").toLowerCase().includes(query) ||
      (t.customerMobile || "").includes(query) ||
      (t.driverName || "").toLowerCase().includes(query) ||
      (t.extraInfo || "").toLowerCase().includes(query)
  );

  const grandTotalPending = Array.from(pendingCustomersMap.values()).reduce(
    (sum, c) => sum + c.totalPending,
    0
  );

  // Toggle pending customer bill dropdown cleanly
  const togglePendingCustomer = (custKey) => {
    const targetId = `pending-${custKey}`;
    if (expandedCustomer === targetId) {
      setExpandedCustomer(null);
      if (settlingCustomerKey === custKey) {
        setSettlingCustomerKey(null);
      }
    } else {
      setExpandedCustomer(targetId);
      setSettlingCustomerKey(null);
      setSettleError("");
    }
  };

  // Open settlement form for a customer inside the expanded bill view
  const openSettleForm = (cust) => {
    setSettlingCustomerKey(cust.key);
    setReceivedNow("");
    setExtraRemainingBaki("");
    setSettleNote("");
    setSettleError("");
    setSettleSuccess("");
  };

  // Handle Partial or Full Settlement for a Customer
  const handleConfirmSettlement = async (e, cust) => {
    e.preventDefault();
    if (isSavingSettlement) return;
    setSettleError("");
    setSettleSuccess("");

    const receivedAmt = Number(receivedNow);
    if (!receivedNow || receivedAmt <= 0) {
      setSettleError("कृपया आता जमा झालेली योग्य रक्कम टाका.");
      return;
    }

    if (
      cust.totalPending > 0 &&
      !cust.hasUnpricedNimbaki &&
      receivedAmt > cust.totalPending
    ) {
      setSettleError(
        `जमा रक्कम एकूण बाकीपेक्षा (₹${cust.totalPending.toLocaleString(
          "en-IN"
        )}) जास्त असू शकत नाही.`
      );
      return;
    }

    const nowISO = new Date().toISOString();
    const noteText = settleNote.trim() || "हप्ता जमा";

    // Sort customer's pending trips oldest first (FIFO distribution)
    const oldestFirstTrips = [...cust.trips].sort((a, b) => {
      const da = parseDateValue(getTripDate(a))?.getTime() || 0;
      const dbTime = parseDateValue(getTripDate(b))?.getTime() || 0;
      return da - dbTime;
    });

    let remainingToDistribute = receivedAmt;
    let handledUnpricedTrip = false;
    const updatesByTripId = new Map();

    oldestFirstTrips.forEach((trip) => {
      const currentPaid = getTripPaidAmount(trip);
      const currentPending = getTripPendingAmount(trip);
      const existingHistory = getTripInstallments(trip);

      // Case 1: Trip has a known pending balance
      if (currentPending > 0) {
        if (remainingToDistribute <= 0) return;

        const appliedHere = Math.min(remainingToDistribute, currentPending);
        remainingToDistribute -= appliedHere;

        const updatedPaid = currentPaid + appliedHere;
        const updatedPending = Math.max(0, currentPending - appliedHere);
        const updatedStatus = updatedPending === 0 ? "jama" : "nimbaki";
        const updatedHistory = [
          ...existingHistory,
          {
            amount: appliedHere,
            paidAt: nowISO,
            label: updatedPending === 0 ? "अंतिम जमा (पूर्ण)" : noteText,
          },
        ];

        updatesByTripId.set(trip.id, {
          paidAmount: updatedPaid,
          pendingAmount: updatedPending,
          paymentStatus: updatedStatus,
          paymentHistory: updatedHistory,
          lastSettledAt: nowISO,
          updatedAt: serverTimestamp(),
        });
      }
      // Case 2: Driver-logged "nimbaki" or "baki" without tripRate (currentPending === 0)
      else if (
        (trip.paymentStatus === "nimbaki" || trip.paymentStatus === "baki") &&
        !handledUnpricedTrip &&
        remainingToDistribute > 0
      ) {
        handledUnpricedTrip = true;
        const appliedHere = remainingToDistribute;
        remainingToDistribute = 0;

        const manualStillBaki = Math.max(0, Number(extraRemainingBaki || 0));
        const updatedPaid = currentPaid + appliedHere;
        const updatedStatus = manualStillBaki === 0 ? "jama" : "nimbaki";
        const updatedHistory = [
          ...existingHistory,
          {
            amount: appliedHere,
            paidAt: nowISO,
            label: manualStillBaki === 0 ? "अंतिम जमा (पूर्ण)" : noteText,
          },
        ];

        updatesByTripId.set(trip.id, {
          paidAmount: updatedPaid,
          pendingAmount: manualStillBaki,
          paymentStatus: updatedStatus,
          paymentHistory: updatedHistory,
          lastSettledAt: nowISO,
          updatedAt: serverTimestamp(),
        });
      }
    });

    if (updatesByTripId.size === 0) {
      setSettleError("अपडेट करण्यासाठी कोणतीही वैध ट्रिप सापडली नाही.");
      return;
    }

    setIsSavingSettlement(true);
    try {
      const writePromises = [];
      updatesByTripId.forEach((patch, tripId) => {
        if (tripId) {
          writePromises.push(updateDoc(doc(db, "trips", tripId), patch));
        }
      });

      if (navigator.onLine) {
        await Promise.all(writePromises);
      } else {
        Promise.all(writePromises).catch((err) =>
          console.error("Offline settlement queue error:", err)
        );
      }

      const nextTrips = trips.map((t) =>
        updatesByTripId.has(t.id) ? { ...t, ...updatesByTripId.get(t.id) } : t
      );
      setTrips(nextTrips);
      localStorage.setItem("owner_cached_trips", JSON.stringify(nextTrips));

      setSettlingCustomerKey(null);
      setReceivedNow("");
      setExtraRemainingBaki("");
      setSettleNote("");
      setSettleSuccess(
        navigator.onLine
          ? `₹${receivedAmt.toLocaleString(
              "en-IN"
            )} जमा Firebase मध्ये नोंदवले गेले! हिशोब अपडेट झाला आहे.`
          : `₹${receivedAmt.toLocaleString(
              "en-IN"
            )} ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये अपडेट होईल.`
      );
    } catch (err) {
      console.error("Settlement update failed:", err);
      if (err.code === "permission-denied") {
        setSettleError(
          "Firebase Permission Denied: Firestore Rules तपासा, बदल सेव्ह झाला नाही."
        );
      } else {
        setSettleError("हिशोब अपडेट करताना त्रुटी आली: " + err.message);
      }
    } finally {
      setIsSavingSettlement(false);
    }
  };

  // Build WhatsApp URL with pre-filled Marathi payment reminder (Pending tab)
  const getWhatsAppReminderUrl = (customer) => {
    const cleanPhone = (customer.mobile || "").replace(/\D/g, "");
    const formattedPhone =
      cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const tripDates = customer.trips
      .slice(0, 3)
      .map((t) => formatMarathiDate(getTripDate(t)))
      .join(", ");

    let lines = [
      `नमस्कार ${customer.name} जी,`,
      `तुमच्या टँकर ट्रिपच्या पेमेंटचा तपशील खालीलप्रमाणे आहे:`,
      `• ट्रिप तारखा: ${tripDates}`,
    ];

    if (customer.totalPaidSoFar > 0) {
      lines.push(
        `• यापूर्वी जमा केलेली रक्कम: ₹${customer.totalPaidSoFar.toLocaleString(
          "en-IN"
        )}`
      );
    }

    if (customer.totalPending > 0) {
      lines.push(
        `• आता एकूण बाकी रक्कम: ₹${customer.totalPending.toLocaleString(
          "en-IN"
        )}`
      );
    } else {
      lines.push(`• उरलेली बाकी / निमबाकी रक्कम बाकी आहे.`);
    }

    lines.push(`कृपया उरलेले पेमेंट लवकरात लवकर करावे, ही विनंती.`);
    lines.push(`- ${user?.name || "मालक"}`);

    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  // Build WhatsApp URL with complete paid bill receipt (Paid tab)
  const getWhatsAppPaidBillUrl = (customer) => {
    const cleanPhone = (customer.mobile || "").replace(/\D/g, "");
    const formattedPhone =
      cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const lines = [
      `नमस्कार ${customer.name} जी,`,
      `तुमच्या पूर्ण झालेल्या टँकर ट्रिपच्या बिलाचा संपूर्ण तपशील खालीलप्रमाणे आहे:`,
      ``,
      `• ग्राहक नाव: ${customer.name}`,
      `• एकूण ट्रिप्स: ${customer.trips.length}`,
      `• एकूण जमा रक्कम: ₹${customer.totalPaid.toLocaleString("en-IN")}`,
      `• पेमेंट स्थिती: पूर्ण जमा (₹0 बाकी)`,
      ``,
      `--- ट्रिप्सचा तपशील ---`,
    ];

    customer.trips.forEach((trip, idx) => {
      const paidAmt = getTripPaidAmount(trip);
      const installments = getTripInstallments(trip);

      lines.push(
        `${idx + 1}) ${formatMarathiDateTime(getTripDate(trip))}`
      );
      lines.push(`   जमा रक्कम: ₹${paidAmt.toLocaleString("en-IN")}`);

      if (trip.tripRate) {
        lines.push(
          `   ट्रिप दर: ₹${Number(trip.tripRate).toLocaleString("en-IN")}`
        );
      }

      if (installments.length > 1) {
        lines.push(`   हप्त्यांनुसार जमा:`);
        installments.forEach((inst) => {
          lines.push(
            `    - ${formatMarathiDate(inst.paidAt)} (${
              inst.label || "जमा"
            }): ₹${Number(inst.amount || 0).toLocaleString("en-IN")}`
          );
        });
      }

      if (trip.extraInfo) {
        lines.push(`   तपशील: ${trip.extraInfo}`);
      }

      lines.push(``);
    });

    lines.push(`धन्यवाद!`);
    lines.push(`- ${user?.name || "मालक"}`);

    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  return (
    <section className="mt-6 space-y-4">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        मुख्य मेनूवर जा
      </button>

      {/* Page Title */}
      <div className="px-1">
        <h2 className="text-xl font-bold text-white">
          सर्व ट्रिप्स आणि बिल इतिहास
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">
          सर्व ट्रिप्स व बिलांचा हिशोब
        </p>
      </div>

      {/* Settlement Success Banner */}
      {settleSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-sm font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{settleSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setSettleSuccess("")}
            className="text-emerald-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Global Error Banner (when settlement form is closed) */}
      {settleError && !settlingCustomerKey && (
        <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-sm font-medium flex items-center justify-between gap-2">
          <span>{settleError}</span>
          <button
            type="button"
            onClick={() => setSettleError("")}
            className="text-red-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3 Main Navigation Tabs */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab("pending");
            setExpandedCustomer(null);
            setSettlingCustomerKey(null);
          }}
          className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "pending"
              ? "bg-rose-500 text-white border-rose-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>बाकी ({pendingCustomersMap.size})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("paid");
            setExpandedCustomer(null);
            setSettlingCustomerKey(null);
          }}
          className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "paid"
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>पूर्ण ({paidCustomersMap.size})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("all");
            setExpandedCustomer(null);
            setSettlingCustomerKey(null);
          }}
          className={`py-3 px-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition cursor-pointer ${
            activeTab === "all"
              ? "bg-sky-500 text-slate-950 border-sky-400 shadow-lg"
              : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <Route className="w-4 h-4 shrink-0" />
          <span>सर्व ट्रिप्स ({sortedTrips.length})</span>
        </button>
      </div>

      {/* Search Bar (Customer Name, Mobile Number, or Driver Name) */}
      <div className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-sky-500">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          placeholder="ग्राहक नाव, मोबाईल नंबर किंवा ड्रायव्हर शोधा..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* =================================================================== */}
      {/* TAB 1: PENDING PAYMENTS (BAKI) — COLLAPSIBLE "बिल पहा" + SETTLE     */}
      {/* =================================================================== */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          {/* Overall Pending Summary Card */}
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-rose-300">
                सर्व ग्राहकांची एकूण बाकी रक्कम
              </p>
              <p className="text-2xl font-extrabold text-rose-400 mt-0.5">
                ₹{grandTotalPending.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">बाकी ग्राहक</p>
              <p className="text-lg font-bold text-white">
                {pendingCustomersMap.size}
              </p>
            </div>
          </div>

          {filteredPendingCustomers.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500/50 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-300">
                कोणाचेही पैसे बाकी नाहीत!
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredPendingCustomers.map((cust) => {
                const isExpanded = expandedCustomer === `pending-${cust.key}`;
                const isSettling = settlingCustomerKey === cust.key;
                const hasValidMobile =
                  (cust.mobile || "").replace(/\D/g, "").length >= 10;

                return (
                  <div
                    key={cust.key}
                    className="bg-slate-900 border border-rose-500/30 rounded-2xl overflow-hidden shadow-lg"
                  >
                    {/* Clickable Customer Summary Header (Same style as पूर्ण -> बिल पहा) */}
                    <button
                      type="button"
                      onClick={() => togglePendingCustomer(cust.key)}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                          <User className="w-6 h-6 text-rose-400" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-white">
                            {cust.name}
                          </h3>
                          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-slate-500" />
                            {cust.mobile
                              ? `+91 ${cust.mobile}`
                              : "नंबर उपलब्ध नाही"}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                              बाकी ट्रिप: {cust.trips.length}
                            </span>
                            {cust.totalPending > 0 ? (
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                बाकी: ₹
                                {cust.totalPending.toLocaleString("en-IN")}
                              </span>
                            ) : (
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                बाकी / निमबाकी चालू
                              </span>
                            )}
                            {cust.totalPaidSoFar > 0 && (
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                जमा: ₹
                                {cust.totalPaidSoFar.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                        <span className="hidden sm:inline">
                          {isExpanded ? "लपवा" : "बिल पहा"}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {/* Expanded Bill Details + Settle Payment Inside */}
                    {isExpanded && (
                      <div className="border-t border-slate-800 bg-slate-950/70 p-4 space-y-3.5">
                        {/* Previous Installments History Strip */}
                        {cust.totalPaidSoFar > 0 && (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                                <History className="w-4 h-4 text-amber-400" />
                                यापूर्वी जमा झालेले पैसे (हप्ते):
                              </span>
                              <span className="font-extrabold text-emerald-400">
                                एकूण जमा: ₹
                                {cust.totalPaidSoFar.toLocaleString("en-IN")}
                              </span>
                            </div>

                            {cust.installments.length > 0 && (
                              <div className="space-y-1 pt-1 border-t border-amber-500/20">
                                {cust.installments.map((inst, i) => (
                                  <div
                                    key={i}
                                    className="flex items-center justify-between text-xs text-slate-200"
                                  >
                                    <span>
                                      • {formatMarathiDate(inst.paidAt)} (
                                      {inst.label || "जमा"})
                                    </span>
                                    <span className="font-bold text-emerald-400">
                                      + ₹
                                      {Number(inst.amount || 0).toLocaleString(
                                        "en-IN"
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Pending Trips List */}
                        <div className="space-y-2.5">
                          <p className="text-xs font-semibold text-rose-400">
                            बाकी ट्रिप्सचा तपशील:
                          </p>
                          {cust.trips.map((trip, idx) => {
                            const pendingAmt = getTripPendingAmount(trip);
                            const paidAmt = getTripPaidAmount(trip);
                            const isNimbaki = trip.paymentStatus === "nimbaki";

                            return (
                              <div
                                key={trip.id || idx}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs text-slate-300 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                    {formatMarathiDateTime(getTripDate(trip))}
                                  </span>
                                  <span
                                    className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${
                                      isNimbaki
                                        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                        : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                    }`}
                                  >
                                    {isNimbaki
                                      ? `निमबाकी (₹${paidAmt.toLocaleString(
                                          "en-IN"
                                        )} जमा${
                                          pendingAmt > 0
                                            ? ` • ₹${pendingAmt.toLocaleString(
                                                "en-IN"
                                              )} बाकी`
                                            : ""
                                        })`
                                      : pendingAmt > 0
                                      ? `बाकी: ₹${pendingAmt.toLocaleString(
                                          "en-IN"
                                        )}`
                                      : "बाकी नोंद"}
                                  </span>
                                </div>

                                {trip.tripRate && (
                                  <p className="text-xs text-slate-400">
                                    ट्रिप दर: ₹
                                    {Number(trip.tripRate).toLocaleString(
                                      "en-IN"
                                    )}
                                  </p>
                                )}

                                {trip.extraInfo && (
                                  <p className="text-xs text-slate-300 bg-slate-950 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                    <span>{trip.extraInfo}</span>
                                  </p>
                                )}

                                <div>
                                  <AddedByBadge trip={trip} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Action Buttons Inside Expanded Bill: Settle + WhatsApp */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              isSettling
                                ? setSettlingCustomerKey(null)
                                : openSettleForm(cust)
                            }
                            className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md cursor-pointer"
                          >
                            <Wallet className="w-4 h-4 shrink-0" />
                            <span>
                              {isSettling
                                ? "फॉर्म बंद करा"
                                : "पैसे जमा करा (Settle)"}
                            </span>
                          </button>

                          {hasValidMobile ? (
                            <a
                              href={getWhatsAppReminderUrl(cust)}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" />
                              <span>WhatsApp मेसेज</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className="w-full bg-slate-800 text-slate-500 font-semibold text-xs py-3 px-3 rounded-xl cursor-not-allowed"
                            >
                              नंबर नाही
                            </button>
                          )}
                        </div>

                        {/* INLINE SETTLEMENT PANEL (Opens when user clicks पैसे जमा करा) */}
                        {isSettling && (
                          <form
                            onSubmit={(e) => handleConfirmSettlement(e, cust)}
                            className="p-4 rounded-2xl bg-slate-900 border border-sky-500/40 space-y-3.5"
                          >
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                              <h4 className="text-sm font-bold text-sky-300">
                                बाकी रक्कम जमा करा ({cust.name})
                              </h4>
                              <button
                                type="button"
                                onClick={() => setSettlingCustomerKey(null)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {settleError && (
                              <p className="text-xs font-medium text-red-300 bg-red-500/15 border border-red-500/30 rounded-lg p-2.5">
                                {settleError}
                              </p>
                            )}

                            {cust.totalPending > 0 && (
                              <div className="flex items-center justify-between gap-2 bg-slate-950 rounded-xl p-2.5 border border-slate-800">
                                <span className="text-xs text-slate-300">
                                  एकूण बाकी:{" "}
                                  <strong className="text-rose-400">
                                    ₹{cust.totalPending.toLocaleString("en-IN")}
                                  </strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReceivedNow(String(cust.totalPending))
                                  }
                                  className="text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg cursor-pointer"
                                >
                                  पूर्ण रक्कम भरा (₹
                                  {cust.totalPending.toLocaleString("en-IN")})
                                </button>
                              </div>
                            )}

                            <div>
                              <label className="block text-xs font-semibold text-slate-200 mb-1">
                                आता किती पैसे दिले? (₹)
                              </label>
                              <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
                                <IndianRupee className="w-4 h-4 text-emerald-400 shrink-0" />
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="आता मिळालेली रक्कम टाका"
                                  value={receivedNow}
                                  onChange={(e) =>
                                    setReceivedNow(e.target.value)
                                  }
                                  className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                                />
                                <NumericMicButton
                                  onTranscript={(digits) =>
                                    setReceivedNow(digits)
                                  }
                                  onError={setSettleError}
                                />
                              </div>
                            </div>

                            {cust.hasUnpricedNimbaki && (
                              <div>
                                <label className="block text-xs font-semibold text-amber-300 mb-1">
                                  अजून किती पैसे बाकी राहिले आहेत? (पूर्ण दिले
                                  असल्यास 0 ठेवा)
                                </label>
                                <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-1.5">
                                  <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
                                  <input
                                    type="number"
                                    min="0"
                                    placeholder="0 (पूर्ण सेटल) किंवा उरलेली बाकी रक्कम"
                                    value={extraRemainingBaki}
                                    onChange={(e) =>
                                      setExtraRemainingBaki(e.target.value)
                                    }
                                    className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                                  />
                                </div>
                              </div>
                            )}

                            {cust.totalPending > 0 &&
                              Number(receivedNow) > 0 && (
                                <div className="text-xs px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                                  <span className="text-slate-400">
                                    या हप्त्यानंतर उरलेली बाकी:
                                  </span>
                                  <span
                                    className={`font-bold ${
                                      Math.max(
                                        0,
                                        cust.totalPending - Number(receivedNow)
                                      ) === 0
                                        ? "text-emerald-400"
                                        : "text-rose-400"
                                    }`}
                                  >
                                    {Math.max(
                                      0,
                                      cust.totalPending - Number(receivedNow)
                                    ) === 0
                                      ? "₹0 (बिल पूर्ण सेटल होईल)"
                                      : `₹${Math.max(
                                          0,
                                          cust.totalPending -
                                            Number(receivedNow)
                                        ).toLocaleString("en-IN")} बाकी राहील`}
                                  </span>
                                </div>
                              )}

                            <div>
                              <label className="block text-xs font-medium text-slate-400 mb-1">
                                टीप (ऐच्छिक — उदा. रोख / PhonePe)
                              </label>
                              <input
                                type="text"
                                placeholder="उदा. रोख दिले / ऑनलाइन जमा"
                                value={settleNote}
                                onChange={(e) => setSettleNote(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={isSavingSettlement}
                              className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-sm py-3 rounded-xl transition cursor-pointer"
                            >
                              {isSavingSettlement
                                ? "अपडेट करत आहे..."
                                : "जमा नोंदवा व हिशोब अपडेट करा"}
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: PAID TRIPS / CUSTOMER BILL HISTORY + WHATSAPP FULL BILL      */}
      {/* =================================================================== */}
      {activeTab === "paid" && (
        <div className="space-y-3.5">
          {filteredPaidCustomers.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-300">
                कोणत्याही पूर्ण झालेल्या ट्रिपची नोंद सापडली नाही
              </p>
            </div>
          ) : (
            filteredPaidCustomers.map((cust) => {
              const isExpanded = expandedCustomer === `paid-${cust.key}`;
              const hasValidMobile =
                (cust.mobile || "").replace(/\D/g, "").length >= 10;

              return (
                <div
                  key={cust.key}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg"
                >
                  {/* Customer Bill Summary Header */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCustomer(isExpanded ? null : `paid-${cust.key}`)
                    }
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                        <User className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-white">
                          {cust.name}
                        </h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-500" />
                          {cust.mobile || "नंबर उपलब्ध नाही"}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/25">
                            एकूण ट्रिप: {cust.trips.length}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                            एकूण जमा: ₹{cust.totalPaid.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                      <span className="hidden sm:inline">
                        {isExpanded ? "लपवा" : "बिल पहा"}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Bill History: All Paid Trips + WhatsApp Full Bill Button */}
                  {isExpanded && (
                    <div className="border-t border-slate-800 bg-slate-950/70 p-4 space-y-3">
                      <p className="text-xs font-semibold text-emerald-400">
                        सर्व पूर्ण झालेल्या ट्रिप्सचा तपशील (बिल इतिहास):
                      </p>

                      {cust.trips.map((trip, idx) => {
                        const paidAmt = getTripPaidAmount(trip);
                        const installments = getTripInstallments(trip);

                        return (
                          <div
                            key={trip.id || idx}
                            className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                                {formatMarathiDateTime(getTripDate(trip))}
                              </span>
                              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                पूर्ण जमा: ₹{paidAmt.toLocaleString("en-IN")}
                              </span>
                            </div>

                            {trip.tripRate && (
                              <p className="text-xs text-slate-400">
                                ट्रिप दर: ₹
                                {Number(trip.tripRate).toLocaleString("en-IN")}
                              </p>
                            )}

                            {installments.length > 1 && (
                              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1">
                                <p className="text-[11px] font-semibold text-sky-300">
                                  हप्त्यांनुसार जमा तपशील:
                                </p>
                                {installments.map((inst, i) => (
                                  <div
                                    key={i}
                                    className="flex items-center justify-between text-[11px] text-slate-300"
                                  >
                                    <span>
                                      {formatMarathiDate(inst.paidAt)} (
                                      {inst.label || "जमा"})
                                    </span>
                                    <span className="font-bold text-emerald-400">
                                      ₹
                                      {Number(inst.amount || 0).toLocaleString(
                                        "en-IN"
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {trip.extraInfo && (
                              <p className="text-xs text-slate-200 bg-slate-950 rounded-lg px-3 py-2 flex items-start gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span>{trip.extraInfo}</span>
                              </p>
                            )}

                            <div>
                              <AddedByBadge trip={trip} />
                            </div>
                          </div>
                        );
                      })}

                      {/* WhatsApp Full Paid Bill Button */}
                      <div className="pt-1">
                        {hasValidMobile ? (
                          <a
                            href={getWhatsAppPaidBillUrl(cust)}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-md"
                          >
                            <MessageCircle className="w-4 h-4 shrink-0" />
                            <span>WhatsApp वर संपूर्ण बिल पाठवा</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="w-full bg-slate-800 text-slate-500 font-semibold text-xs py-3 px-4 rounded-xl cursor-not-allowed"
                          >
                            नंबर नाही (WhatsApp पाठवता येणार नाही)
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: ALL TRIPS FEED (COMBINED CHRONOLOGICAL LIST)                 */}
      {/* =================================================================== */}
      {activeTab === "all" && (
        <div className="space-y-3">
          {filteredAllTrips.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <Route className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-300">
                कोणतीही ट्रिप नोंद सापडली नाही
              </p>
            </div>
          ) : (
            filteredAllTrips.map((trip, idx) => {
              const paidAmt = getTripPaidAmount(trip);
              const pendingAmt = getTripPendingAmount(trip);
              const isPaid =
                trip.paymentStatus === "jama" && pendingAmt === 0;
              const isNimbaki = trip.paymentStatus === "nimbaki";

              return (
                <div
                  key={trip.id || idx}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-md"
                >
                  {/* Top Row: Customer Info + Payment Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {trip.customerName || "ग्राहक"}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-500" />
                        {trip.customerMobile || "नंबर नाही"}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                        isPaid
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : isNimbaki
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                      }`}
                    >
                      {isPaid
                        ? `पूर्ण जमा: ₹${paidAmt.toLocaleString("en-IN")}`
                        : isNimbaki
                        ? `निमबाकी (₹${paidAmt.toLocaleString("en-IN")} जमा${
                            pendingAmt > 0
                              ? ` • ₹${pendingAmt.toLocaleString("en-IN")} बाकी`
                              : ""
                          })`
                        : pendingAmt > 0
                        ? `बाकी: ₹${pendingAmt.toLocaleString("en-IN")}`
                        : "बाकी नोंद"}
                    </span>
                  </div>

                  {/* Date + Rate Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      {formatMarathiDateTime(getTripDate(trip))}
                    </span>

                    {trip.tripRate && (
                      <span className="font-semibold text-slate-300">
                        दर: ₹{Number(trip.tripRate).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {/* Extra Info */}
                  {trip.extraInfo && (
                    <p className="text-xs text-slate-200 bg-slate-950 rounded-lg px-3 py-2 flex items-start gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{trip.extraInfo}</span>
                    </p>
                  )}

                  {/* Added By Role Badge (Driver vs Owner) */}
                  <div className="pt-0.5">
                    <AddedByBadge trip={trip} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}

