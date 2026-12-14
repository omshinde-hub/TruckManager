



// import { useState, useEffect, useRef } from "react";
// import {
//   collection,
//   doc,
//   setDoc,
//   addDoc,
//   onSnapshot,
//   increment,
//   serverTimestamp,
// } from "firebase/firestore";
// import { db } from "../firebase";
// import {
//   Truck,
//   LogOut,
//   Wifi,
//   WifiOff,
//   Route,
//   Fuel,
//   User,
//   Phone,
//   FileText,
//   IndianRupee,
//   CheckCircle2,
//   UserCheck,
//   X,
//   Wallet,
//   Mic,
//   AlertTriangle,
// } from "lucide-react";

// // Reusable Voice-to-Text Mic Button Component (Marathi Speech Recognition)
// function VoiceMicButton({
//   fieldId,
//   activeMicField,
//   setActiveMicField,
//   onTranscript,
//   isNumeric = false,
//   disabled = false,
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
//           // Ignore cleanup errors
//         }
//       }
//     };
//   }, []);

//   const handleMicClick = () => {
//     if (disabled) return;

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

//     recognition.onstart = () => {
//       setActiveMicField(fieldId);
//     };

//     recognition.onresult = (event) => {
//       const spokenText = event.results[0][0].transcript || "";
//       if (isNumeric) {
//         const digitsOnly = spokenText.replace(/\D/g, "");
//         if (digitsOnly) {
//           onTranscript(digitsOnly);
//         } else {
//           onError("आवाजातून नंबर समजला नाही, कृपया पुन्हा बोला.");
//         }
//       } else {
//         onTranscript(spokenText.trim());
//       }
//     };

//     recognition.onerror = (event) => {
//       if (event.error === "not-allowed") {
//         onError("कृपया ब्राउझरमध्ये माईक (Microphone) परवानगी द्या.");
//       } else if (event.error === "network") {
//         onError("ऑफलाईन असताना व्हॉइस टायपिंग चालत नसल्यास कृपया टाईप करा.");
//       } else if (event.error !== "aborted") {
//         onError("आवाज स्पष्ट ऐकू आला नाही, कृपया पुन्हा प्रयत्न करा.");
//       }
//       setActiveMicField(null);
//     };

//     recognition.onend = () => {
//       setActiveMicField(null);
//     };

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
//       disabled={disabled}
//       title={isListening ? "ऐकत आहे... थांबवण्यासाठी दाबा" : "बोलून टाईप करा"}
//       className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
//         disabled
//           ? "opacity-40 cursor-not-allowed text-slate-500"
//           : isListening
//           ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/40"
//           : "bg-slate-800 hover:bg-slate-700 text-emerald-400"
//       }`}
//     >
//       <Mic className="w-4 h-4" />
//     </button>
//   );
// }

// export default function DriverLanding({ user, isOnline, onLogout }) {
//   const [activeTab, setActiveTab] = useState("trip"); // "trip" | "expense"
//   const [activeMicField, setActiveMicField] = useState(null);
//   const [isSaving, setIsSaving] = useState(false);

//   // Cached customers list (Firestore + localStorage for offline search)
//   const [customers, setCustomers] = useState(() => {
//     try {
//       const saved = localStorage.getItem("cached_customers");
//       return saved ? JSON.parse(saved) : [];
//     } catch {
//       return [];
//     }
//   });

//   // Recent local entries for instant driver confirmation
//   const [recentLogs, setRecentLogs] = useState(() => {
//     try {
//       const saved = localStorage.getItem("driver_recent_logs");
//       return saved ? JSON.parse(saved) : [];
//     } catch {
//       return [];
//     }
//   });

//   // Trip form states
//   const [customerName, setCustomerName] = useState("");
//   const [customerMobile, setCustomerMobile] = useState("");
//   const [extraInfo, setExtraInfo] = useState("");
//   const [paymentType, setPaymentType] = useState("jama"); // "jama" | "baki" | "nimbaki"
//   const [amountValue, setAmountValue] = useState("");
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [showSuggestions, setShowSuggestions] = useState(false);

//   // Expense form states
//   const [expenseCategory, setExpenseCategory] = useState("डिझेल");
//   const [expenseDetails, setExpenseDetails] = useState("");
//   const [expenseAmount, setExpenseAmount] = useState("");
//   const [paidBy, setPaidBy] = useState("driver"); // "owner" | "driver"

//   // Feedback alerts
//   const [errorMsg, setErrorMsg] = useState("");
//   const [successMsg, setSuccessMsg] = useState("");

//   // Sync customers collection from Firestore
//   useEffect(() => {
//     const unsubscribe = onSnapshot(
//       collection(db, "customers"),
//       (snapshot) => {
//         const list = snapshot.docs.map((d) => ({
//           id: d.id,
//           ...d.data(),
//         }));
//         setCustomers(list);
//         localStorage.setItem("cached_customers", JSON.stringify(list));
//       },
//       (err) => {
//         console.error("Firestore customers sync error:", err);
//         if (err.code === "permission-denied") {
//           setErrorMsg(
//             "Firebase Permission Denied: Firestore Rules मध्ये read/write परवानगी सुरू करा."
//           );
//         }
//       }
//     );

//     return () => unsubscribe();
//   }, []);

//   // Search existing customers by EITHER Name OR Mobile Number
//   const filteredCustomers = customers.filter((c) => {
//     if (selectedCustomer) return false;
//     const nameQuery = customerName.trim().toLowerCase();
//     const mobileQuery = customerMobile.trim();

//     if (!nameQuery && !mobileQuery) return false;

//     const matchesName =
//       nameQuery.length > 0 &&
//       ((c.name && c.name.toLowerCase().includes(nameQuery)) ||
//         (c.mobile && c.mobile.includes(nameQuery)));

//     const matchesMobile =
//       mobileQuery.length >= 3 && c.mobile && c.mobile.includes(mobileQuery);

//     return matchesName || matchesMobile;
//   });

//   // Select existing customer from suggestions
//   const handleSelectCustomer = (customer) => {
//     setSelectedCustomer(customer);
//     setCustomerName(customer.name || "");
//     setCustomerMobile(customer.mobile || "");
//     setShowSuggestions(false);
//     setErrorMsg("");
//   };

//   // Clear selected customer
//   const handleClearSelectedCustomer = () => {
//     setSelectedCustomer(null);
//     setCustomerName("");
//     setCustomerMobile("");
//   };

//   // Save Trip Entry (Firestore + Offline Queue + Auto-merge by mobile number)
//   const handleSaveTrip = async (e) => {
//     e.preventDefault();
//     if (isSaving) return;
//     setErrorMsg("");
//     setSuccessMsg("");

//     const cleanMobile = customerMobile.replace(/\D/g, "");
//     if (!customerName.trim()) {
//       setErrorMsg("कृपया ग्राहकाचे नाव टाका.");
//       return;
//     }
//     if (cleanMobile.length !== 10) {
//       setErrorMsg("मोबाईल नंबर शिवाय नोंद होणार नाही! कृपया १० अंकी नंबर टाका.");
//       return;
//     }

//     const numericAmount = Number(amountValue);
//     if (!amountValue || numericAmount <= 0) {
//       if (paymentType === "jama") {
//         setErrorMsg("जमासाठी किती पैसे जमा केले ते टाका.");
//       } else if (paymentType === "baki") {
//         setErrorMsg("बाकीसाठी ट्रिप कितीला धरली (बाकी रक्कम) ते टाका.");
//       } else {
//         setErrorMsg("निमबाकीसाठी किती पैसे दिले ते टाका.");
//       }
//       return;
//     }

//     const timestamp = new Date().toISOString();
//     const paidAmount =
//       paymentType === "jama" || paymentType === "nimbaki" ? numericAmount : 0;
//     const pendingAmount = paymentType === "baki" ? numericAmount : 0;

//     const tripPayload = {
//       customerName: customerName.trim(),
//       customerMobile: cleanMobile,
//       extraInfo: extraInfo.trim(),
//       paymentStatus: paymentType, // "jama" | "baki" | "nimbaki"
//       paidAmount,
//       pendingAmount,
//       driverName: user?.name || "",
//       driverMobile: user?.mobile || "",
//       createdAt: timestamp,
//       serverCreatedAt: serverTimestamp(),
//     };

//     const customerRef = doc(db, "customers", cleanMobile);
//     const customerPayload = {
//       name: customerName.trim(),
//       mobile: cleanMobile,
//       tripCount: increment(1),
//       lastTripAt: timestamp,
//       updatedAt: serverTimestamp(),
//     };

//     setIsSaving(true);
//     try {
//       const tripWrite = addDoc(collection(db, "trips"), tripPayload);
//       const customerWrite = setDoc(customerRef, customerPayload, {
//         merge: true,
//       });

//       if (navigator.onLine) {
//         await Promise.all([tripWrite, customerWrite]);
//       } else {
//         tripWrite.catch((err) => console.error("Offline trip queue error:", err));
//         customerWrite.catch((err) =>
//           console.error("Offline customer queue error:", err)
//         );
//       }

//       // Update local customer cache immediately
//       const existingIndex = customers.findIndex(
//         (c) => c.mobile === cleanMobile
//       );
//       let updatedCustomers;
//       if (existingIndex > -1) {
//         updatedCustomers = [...customers];
//         updatedCustomers[existingIndex] = {
//           ...updatedCustomers[existingIndex],
//           name: customerName.trim(),
//           tripCount: (updatedCustomers[existingIndex].tripCount || 0) + 1,
//         };
//       } else {
//         updatedCustomers = [
//           ...customers,
//           {
//             id: cleanMobile,
//             name: customerName.trim(),
//             mobile: cleanMobile,
//             tripCount: 1,
//           },
//         ];
//       }
//       setCustomers(updatedCustomers);
//       localStorage.setItem("cached_customers", JSON.stringify(updatedCustomers));

//       // Add to recent local logs
//       const paymentLabel =
//         paymentType === "jama"
//           ? `जमा (₹${paidAmount})`
//           : paymentType === "baki"
//           ? `बाकी (₹${pendingAmount})`
//           : `निमबाकी (₹${paidAmount} दिले)`;

//       const newLog = {
//         id: Date.now(),
//         type: "trip",
//         title: `${customerName.trim()} (${cleanMobile})`,
//         subtitle: `${paymentLabel}${
//           extraInfo.trim() ? ` • ${extraInfo.trim()}` : ""
//         }`,
//         time: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       };
//       const nextLogs = [newLog, ...recentLogs].slice(0, 10);
//       setRecentLogs(nextLogs);
//       localStorage.setItem("driver_recent_logs", JSON.stringify(nextLogs));

//       // Reset form
//       setSelectedCustomer(null);
//       setCustomerName("");
//       setCustomerMobile("");
//       setExtraInfo("");
//       setPaymentType("jama");
//       setAmountValue("");
//       setSuccessMsg(
//         navigator.onLine
//           ? "ट्रिपची नोंद Firebase मध्ये यशस्वीरित्या जतन झाली!"
//           : "ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये जाईल."
//       );
//     } catch (err) {
//       console.error("Trip save failed:", err);
//       if (err.code === "permission-denied") {
//         setErrorMsg(
//           "Firebase Permission Denied: Firestore Rules तपासा, डेटा सेव्ह झाला नाही."
//         );
//       } else {
//         setErrorMsg("डेटा सेव्ह करताना त्रुटी आली: " + err.message);
//       }
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // Save Expense Entry (Diesel / Other with Owner vs Driver split)
//   const handleSaveExpense = async (e) => {
//     e.preventDefault();
//     if (isSaving) return;
//     setErrorMsg("");
//     setSuccessMsg("");

//     if (!expenseAmount || Number(expenseAmount) <= 0) {
//       setErrorMsg("कृपया खर्चाची योग्य रक्कम टाका.");
//       return;
//     }

//     const timestamp = new Date().toISOString();
//     const numericAmount = Number(expenseAmount);

//     const expensePayload = {
//       category: expenseCategory,
//       details: expenseDetails.trim(),
//       amount: numericAmount,
//       paidBy: paidBy, // "owner" | "driver"
//       driverName: user?.name || "",
//       driverMobile: user?.mobile || "",
//       createdAt: timestamp,
//       serverCreatedAt: serverTimestamp(),
//     };

//     setIsSaving(true);
//     try {
//       const expenseWrite = addDoc(collection(db, "expenses"), expensePayload);

//       if (navigator.onLine) {
//         await expenseWrite;
//       } else {
//         expenseWrite.catch((err) =>
//           console.error("Offline expense queue error:", err)
//         );
//       }

//       const payerLabel = paidBy === "owner" ? "मालक" : "ड्रायव्हर";
//       const newLog = {
//         id: Date.now(),
//         type: "expense",
//         title: `${expenseCategory} - ₹${numericAmount}`,
//         subtitle: `पैसे दिले: ${payerLabel}${
//           expenseDetails.trim() ? ` • ${expenseDetails.trim()}` : ""
//         }`,
//         time: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       };
//       const nextLogs = [newLog, ...recentLogs].slice(0, 10);
//       setRecentLogs(nextLogs);
//       localStorage.setItem("driver_recent_logs", JSON.stringify(nextLogs));

//       // Reset expense form
//       setExpenseCategory("डिझेल");
//       setExpenseDetails("");
//       setExpenseAmount("");
//       setPaidBy("driver");
//       setSuccessMsg(
//         navigator.onLine
//           ? "खर्चाची नोंद Firebase मध्ये यशस्वीरित्या जतन झाली!"
//           : "ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये जाईल."
//       );
//     } catch (err) {
//       console.error("Expense save failed:", err);
//       if (err.code === "permission-denied") {
//         setErrorMsg(
//           "Firebase Permission Denied: Firestore Rules तपासा, खर्च सेव्ह झाला नाही."
//         );
//       } else {
//         setErrorMsg("खर्च सेव्ह करताना त्रुटी आली: " + err.message);
//       }
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const expenseCategories = ["डिझेल", "टोल", "दुरुस्ती / पंक्चर", "इतर खर्च"];

//   // Dynamic styling and labels for Jama / Baki / Nimbaki amount box
//   const paymentBoxConfig = {
//     jama: {
//       wrapper: "bg-emerald-500/10 border-emerald-500/30",
//       labelColor: "text-emerald-300",
//       labelText: "जमा - किती पैसे जमा केले? (₹)",
//       inputBorder: "border-emerald-500/40 focus-within:border-emerald-400",
//       iconColor: "text-emerald-400",
//       placeholder: "जमा केलेली रक्कम टाका किंवा बोला",
//     },
//     baki: {
//       wrapper: "bg-rose-500/10 border-rose-500/30",
//       labelColor: "text-rose-300",
//       labelText: "बाकी - ट्रिप कितीला धरली / किती पैसे बाकी आहेत? (₹)",
//       inputBorder: "border-rose-500/40 focus-within:border-rose-400",
//       iconColor: "text-rose-400",
//       placeholder: "बाकी रक्कम टाका किंवा बोला",
//     },
//     nimbaki: {
//       wrapper: "bg-amber-500/10 border-amber-500/30",
//       labelColor: "text-amber-300",
//       labelText: "निमबाकी - किती पैसे दिले? (₹)",
//       inputBorder: "border-amber-500/40 focus-within:border-amber-400",
//       iconColor: "text-amber-400",
//       placeholder: "दिलेली रक्कम टाका किंवा बोला",
//     },
//   }[paymentType];

//   return (
//     <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6">
//       <div className="max-w-xl mx-auto">
//         {/* Top Driver Header */}
//         <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
//           <div className="flex items-center gap-3">
//             <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
//               <Truck className="w-6 h-6 text-emerald-400" />
//             </div>
//             <div>
//               <h1 className="font-bold text-base sm:text-lg leading-tight">
//                 {user.name}
//               </h1>
//               <p className="text-xs text-slate-400 mt-0.5">
//                 ड्रायव्हर • +91 {user.mobile}
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-2">
//             <span
//               className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
//                 isOnline
//                   ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
//                   : "bg-amber-500/15 text-amber-300 border border-amber-500/20"
//               }`}
//             >
//               {isOnline ? (
//                 <Wifi className="w-3.5 h-3.5" />
//               ) : (
//                 <WifiOff className="w-3.5 h-3.5" />
//               )}
//               {isOnline ? "ऑनलाईन" : "ऑफलाईन"}
//             </span>

//             <button
//               type="button"
//               onClick={onLogout}
//               className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl transition cursor-pointer"
//             >
//               <LogOut className="w-4 h-4" />
//               <span>बाहेर पडा</span>
//             </button>
//           </div>
//         </header>

//         {/* Two Main Navigation Tabs */}
//         <div className="grid grid-cols-2 gap-3 mt-4">
//           <button
//             type="button"
//             onClick={() => {
//               setActiveTab("trip");
//               setErrorMsg("");
//               setSuccessMsg("");
//             }}
//             className={`py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 border transition cursor-pointer ${
//               activeTab === "trip"
//                 ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
//                 : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//             }`}
//           >
//             <Route className="w-5 h-5" />
//             ट्रिप नोंदवा
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setActiveTab("expense");
//               setErrorMsg("");
//               setSuccessMsg("");
//             }}
//             className={`py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 border transition cursor-pointer ${
//               activeTab === "expense"
//                 ? "bg-amber-500 text-slate-950 border-amber-400 shadow-lg"
//                 : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
//             }`}
//           >
//             <Fuel className="w-5 h-5" />
//             खर्च नोंदवा
//           </button>
//         </div>

//         {/* Voice Listening Status Banner */}
//         {activeMicField && (
//           <div className="mt-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
//             <Mic className="w-4 h-4 text-red-400" />
//             <span>माईक चालू आहे... कृपया स्पष्ट बोला</span>
//           </div>
//         )}

//         {/* Alerts */}
//         {errorMsg && (
//           <div className="mt-4 p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm font-medium">
//             {errorMsg}
//           </div>
//         )}

//         {successMsg && (
//           <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium flex items-center gap-2">
//             <CheckCircle2 className="w-5 h-5 shrink-0" />
//             <span>{successMsg}</span>
//           </div>
//         )}

//         {/* TAB 1: TRIP ENTRY FORM */}
//         {activeTab === "trip" && (
//           <form
//             onSubmit={handleSaveTrip}
//             className="mt-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
//           >
//             <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//               <h2 className="text-lg font-bold text-white">
//                 नवीन ट्रिप माहिती भरा
//               </h2>
//               <span className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
//                 माईकने बोलून भरा
//               </span>
//             </div>

//             {/* Important Warning Box */}
//             <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3">
//               <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
//               <div className="text-xs sm:text-sm text-amber-100 leading-relaxed">
//                 <p className="font-bold text-amber-300 mb-0.5">
//                   महत्त्वाची सूचना:
//                 </p>
//                 <p>
//                   ग्राहकाला विचारा आधी ट्रिप टाकलेली आहे का? असेल तर त्यांचा{" "}
//                   <span className="font-bold underline text-white">
//                     पहिला (जुना) मोबाईल नंबर
//                   </span>{" "}
//                   घ्या आणि खालील यादीत{" "}
//                   <span className="font-bold text-white">
//                     नाव किंवा नंबरवर क्लिक करा
//                   </span>
//                   , म्हणजे जुना डेटा उघडेल.
//                 </p>
//               </div>
//             </div>

//             {/* Selected Existing Customer Summary Card */}
//             {selectedCustomer && (
//               <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-between gap-3">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
//                     <UserCheck className="w-5 h-5 text-sky-400" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-sky-300 font-medium">
//                       जुना ग्राहक निवडला आहे
//                     </p>
//                     <p className="text-base font-bold text-white">
//                       {selectedCustomer.name}
//                     </p>
//                     <p className="text-xs text-slate-300 mt-0.5">
//                       मोबाईल: {selectedCustomer.mobile} •{" "}
//                       <span className="text-amber-400 font-bold">
//                         मागील एकूण ट्रिप: {selectedCustomer.tripCount || 0}
//                       </span>
//                     </p>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleClearSelectedCustomer}
//                   className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
//                   title="ग्राहक बदला"
//                 >
//                   <X className="w-4 h-4" />
//                 </button>
//               </div>
//             )}

//             {/* Customer Name Input + Voice Mic */}
//             <div className="relative">
//               <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                 ग्राहक नाव
//               </label>
//               <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500">
//                 <User className="w-4 h-4 text-slate-400 shrink-0" />
//                 <input
//                   type="text"
//                   placeholder="ग्राहकाचे नाव टाका किंवा बोला"
//                   value={customerName}
//                   disabled={Boolean(selectedCustomer)}
//                   onFocus={() => setShowSuggestions(true)}
//                   onChange={(e) => {
//                     setCustomerName(e.target.value);
//                     setShowSuggestions(true);
//                   }}
//                   className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
//                 />
//                 <VoiceMicButton
//                   fieldId="customerName"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   disabled={Boolean(selectedCustomer)}
//                   onError={setErrorMsg}
//                   onTranscript={(text) => {
//                     setCustomerName(text);
//                     setShowSuggestions(true);
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Mobile Number Input + "No Mobile, No Entry" Warning + Voice Mic */}
//             <div>
//               <div className="flex items-center justify-between gap-2 mb-1.5">
//                 <label className="block text-sm font-medium text-slate-200">
//                   मोबाईल नंबर <span className="text-red-400">*</span>
//                 </label>
//                 <span className="text-[11px] font-semibold text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-md">
//                   मोबाईल नंबर शिवाय नोंद होणार नाही
//                 </span>
//               </div>
//               <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500">
//                 <Phone className="w-4 h-4 text-slate-400 shrink-0" />
//                 <input
//                   type="tel"
//                   maxLength={10}
//                   placeholder="१० अंकी मोबाईल नंबर टाका किंवा बोला"
//                   value={customerMobile}
//                   disabled={Boolean(selectedCustomer)}
//                   onFocus={() => setShowSuggestions(true)}
//                   onChange={(e) => {
//                     setCustomerMobile(e.target.value.replace(/\D/g, ""));
//                     setShowSuggestions(true);
//                   }}
//                   className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
//                 />
//                 <VoiceMicButton
//                   fieldId="customerMobile"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   isNumeric={true}
//                   disabled={Boolean(selectedCustomer)}
//                   onError={setErrorMsg}
//                   onTranscript={(digits) => {
//                     setCustomerMobile(digits.slice(0, 10));
//                     setShowSuggestions(true);
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Auto-Suggestions Dropdown (Matches either Name OR Mobile Number) */}
//             {showSuggestions && filteredCustomers.length > 0 && (
//               <div className="bg-slate-950 border border-sky-500/40 rounded-xl overflow-hidden shadow-2xl divide-y divide-slate-800">
//                 <div className="px-3.5 py-2 bg-sky-500/15 text-xs font-semibold text-sky-300">
//                   जुने ग्राहक सापडले — डेटा उघडण्यासाठी नाव किंवा नंबरवर क्लिक करा:
//                 </div>
//                 {filteredCustomers.map((cust) => (
//                   <button
//                     key={cust.id || cust.mobile}
//                     type="button"
//                     onClick={() => handleSelectCustomer(cust)}
//                     className="w-full text-left px-3.5 py-3 hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
//                   >
//                     <div>
//                       <p className="text-sm font-bold text-white">
//                         {cust.name}
//                       </p>
//                       <p className="text-xs text-sky-400 font-medium mt-0.5">
//                         {cust.mobile}
//                       </p>
//                     </div>
//                     <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
//                       एकूण ट्रिप: {cust.tripCount || 0}
//                     </span>
//                   </button>
//                 ))}
//               </div>
//             )}

//             {/* Extra Info Column + Voice Mic */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                 अजून माहिती
//               </label>
//               <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-emerald-500">
//                 <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
//                 <textarea
//                   rows={2}
//                   placeholder="ठिकाण, खेपा किंवा इतर माहिती लिहा किंवा बोला"
//                   value={extraInfo}
//                   onChange={(e) => setExtraInfo(e.target.value)}
//                   className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <VoiceMicButton
//                   fieldId="extraInfo"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   onError={setErrorMsg}
//                   onTranscript={(text) =>
//                     setExtraInfo((prev) => (prev ? `${prev} ${text}` : text))
//                   }
//                 />
//               </div>
//             </div>

//             {/* Paise (3 Sections: Jama, Baki, Nimbaki) */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-2">
//                 पैसे
//               </label>
//               <div className="grid grid-cols-3 gap-2.5">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setPaymentType("jama");
//                     setAmountValue("");
//                   }}
//                   className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     paymentType === "jama"
//                       ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   जमा
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => {
//                     setPaymentType("baki");
//                     setAmountValue("");
//                   }}
//                   className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     paymentType === "baki"
//                       ? "bg-rose-500 text-white border-rose-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   बाकी
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => {
//                     setPaymentType("nimbaki");
//                     setAmountValue("");
//                   }}
//                   className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     paymentType === "nimbaki"
//                       ? "bg-amber-500 text-slate-950 border-amber-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   निमबाकी
//                 </button>
//               </div>
//             </div>

//             {/* Amount Box for Jama, Baki & Nimbaki + Voice Mic */}
//             <div className={`p-3.5 rounded-xl border ${paymentBoxConfig.wrapper}`}>
//               <label
//                 className={`block text-sm font-semibold mb-1.5 ${paymentBoxConfig.labelColor}`}
//               >
//                 {paymentBoxConfig.labelText}
//               </label>
//               <div
//                 className={`flex items-center gap-2 bg-slate-950 border rounded-xl px-3 py-1.5 ${paymentBoxConfig.inputBorder}`}
//               >
//                 <IndianRupee
//                   className={`w-4 h-4 shrink-0 ${paymentBoxConfig.iconColor}`}
//                 />
//                 <input
//                   type="number"
//                   min="1"
//                   placeholder={paymentBoxConfig.placeholder}
//                   value={amountValue}
//                   onChange={(e) => setAmountValue(e.target.value)}
//                   className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <VoiceMicButton
//                   fieldId="amountValue"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   isNumeric={true}
//                   onError={setErrorMsg}
//                   onTranscript={(digits) => setAmountValue(digits)}
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={isSaving}
//               className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer mt-2"
//             >
//               {isSaving ? "जतन करत आहे..." : "ट्रिप जतन करा"}
//             </button>
//           </form>
//         )}

//         {/* TAB 2: EXPENSE ENTRY FORM (DIESEL & OTHER EXPENSES) */}
//         {activeTab === "expense" && (
//           <form
//             onSubmit={handleSaveExpense}
//             className="mt-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
//           >
//             <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//               <h2 className="text-lg font-bold text-white">
//                 डिझेल आणि इतर खर्च नोंदवा
//               </h2>
//               <span className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
//                 माईकने बोलून भरा
//               </span>
//             </div>

//             {/* Expense Category Selection */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-2">
//                 खर्चाचा प्रकार निवडा
//               </label>
//               <div className="grid grid-cols-2 gap-2.5">
//                 {expenseCategories.map((cat) => (
//                   <button
//                     key={cat}
//                     type="button"
//                     onClick={() => setExpenseCategory(cat)}
//                     className={`py-2.5 px-3 rounded-xl font-semibold text-sm border transition cursor-pointer ${
//                       expenseCategory === cat
//                         ? "bg-amber-500 text-slate-950 border-amber-400"
//                         : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                     }`}
//                   >
//                     {cat}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* Expense Amount + Voice Mic */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                 खर्चाची रक्कम (₹)
//               </label>
//               <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-amber-500">
//                 <IndianRupee className="w-4 h-4 text-slate-400 shrink-0" />
//                 <input
//                   type="number"
//                   min="1"
//                   placeholder="रक्कम टाका किंवा बोला (उदा. 2000)"
//                   value={expenseAmount}
//                   onChange={(e) => setExpenseAmount(e.target.value)}
//                   className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <VoiceMicButton
//                   fieldId="expenseAmount"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   isNumeric={true}
//                   onError={setErrorMsg}
//                   onTranscript={(digits) => setExpenseAmount(digits)}
//                 />
//               </div>
//             </div>

//             {/* Who Paid: Owner vs Driver */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-2 flex items-center gap-1.5">
//                 <Wallet className="w-4 h-4 text-amber-400" />
//                 पैसे कोणी दिले?
//               </label>
//               <div className="grid grid-cols-2 gap-3">
//                 <button
//                   type="button"
//                   onClick={() => setPaidBy("owner")}
//                   className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     paidBy === "owner"
//                       ? "bg-sky-500 text-slate-950 border-sky-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   मालक (Owner)
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => setPaidBy("driver")}
//                   className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
//                     paidBy === "driver"
//                       ? "bg-emerald-500 text-slate-950 border-emerald-400"
//                       : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
//                   }`}
//                 >
//                   ड्रायव्हर (Driver)
//                 </button>
//               </div>
//             </div>

//             {/* Extra Details for Expense + Voice Mic */}
//             <div>
//               <label className="block text-sm font-medium text-slate-200 mb-1.5">
//                 अजून माहिती (ऐच्छिक)
//               </label>
//               <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-amber-500">
//                 <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
//                 <textarea
//                   rows={2}
//                   placeholder="उदा. किती लिटर डिझेल, पंपाचे नाव किंवा बोला"
//                   value={expenseDetails}
//                   onChange={(e) => setExpenseDetails(e.target.value)}
//                   className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <VoiceMicButton
//                   fieldId="expenseDetails"
//                   activeMicField={activeMicField}
//                   setActiveMicField={setActiveMicField}
//                   onError={setErrorMsg}
//                   onTranscript={(text) =>
//                     setExpenseDetails((prev) =>
//                       prev ? `${prev} ${text}` : text
//                     )
//                   }
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={isSaving}
//               className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer mt-2"
//             >
//               {isSaving ? "जतन करत आहे..." : "खर्च जतन करा"}
//             </button>
//           </form>
//         )}

//         {/* Recent Saved Entries List */}
//         {recentLogs.length > 0 && (
//           <div className="mt-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
//             <h3 className="text-xs font-semibold text-slate-400 mb-3">
//               आजच्या जतन केलेल्या नोंदी
//             </h3>
//             <div className="space-y-2.5">
//               {recentLogs.slice(0, 5).map((item) => (
//                 <div
//                   key={item.id}
//                   className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between gap-2"
//                 >
//                   <div>
//                     <p className="text-sm font-semibold text-white">
//                       {item.title}
//                     </p>
//                     <p className="text-xs text-slate-400 mt-0.5">
//                       {item.subtitle}
//                     </p>
//                   </div>
//                   <span className="text-[11px] text-slate-500 shrink-0">
//                     {item.time}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }



import { useState, useEffect, useRef } from "react";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  increment,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Truck,
  LogOut,
  Wifi,
  WifiOff,
  Route,
  Fuel,
  User,
  Phone,
  FileText,
  IndianRupee,
  CheckCircle2,
  UserCheck,
  X,
  Wallet,
  Mic,
  AlertTriangle,
  Hash,
  MessageCircle,
} from "lucide-react";

// Reusable Voice-to-Text Mic Button Component (Marathi Speech Recognition)
function VoiceMicButton({
  fieldId,
  activeMicField,
  setActiveMicField,
  onTranscript,
  isNumeric = false,
  disabled = false,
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
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const handleMicClick = () => {
    if (disabled) return;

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

    recognition.onstart = () => {
      setActiveMicField(fieldId);
    };

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript || "";
      if (isNumeric) {
        const digitsOnly = spokenText.replace(/\D/g, "");
        if (digitsOnly) {
          onTranscript(digitsOnly);
        } else {
          onError("आवाजातून नंबर समजला नाही, कृपया पुन्हा बोला.");
        }
      } else {
        onTranscript(spokenText.trim());
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        onError("कृपया ब्राउझरमध्ये माईक (Microphone) परवानगी द्या.");
      } else if (event.error === "network") {
        onError("ऑफलाईन असताना व्हॉइस टायपिंग चालत नसल्यास कृपया टाईप करा.");
      } else if (event.error !== "aborted") {
        onError("आवाज स्पष्ट ऐकू आला नाही, कृपया पुन्हा प्रयत्न करा.");
      }
      setActiveMicField(null);
    };

    recognition.onend = () => {
      setActiveMicField(null);
    };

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
      disabled={disabled}
      title={isListening ? "ऐकत आहे... थांबवण्यासाठी दाबा" : "बोलून टाईप करा"}
      className={`p-2 rounded-lg transition cursor-pointer shrink-0 ${
        disabled
          ? "opacity-40 cursor-not-allowed text-slate-500"
          : isListening
          ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/40"
          : "bg-slate-800 hover:bg-slate-700 text-emerald-400"
      }`}
    >
      <Mic className="w-4 h-4" />
    </button>
  );
}

export default function DriverLanding({ user, isOnline, onLogout }) {
  const [activeTab, setActiveTab] = useState("trip"); // "trip" | "expense"
  const [activeMicField, setActiveMicField] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Cached customers list (Safe Array check for offline search)
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem("cached_customers");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  // Recent local entries for instant driver confirmation (Safe Array check)
  const [recentLogs, setRecentLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("driver_recent_logs");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  // Trip form states
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [extraInfo, setExtraInfo] = useState("");
  const [tripRate, setTripRate] = useState("");
  const [tripCount, setTripCount] = useState("1");
  const [paymentType, setPaymentType] = useState("jama"); // "jama" | "baki" | "nimbaki"
  const [amountValue, setAmountValue] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Expense form states
  const [expenseCategory, setExpenseCategory] = useState("डिझेल");
  const [expenseDetails, setExpenseDetails] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [paidBy, setPaidBy] = useState("driver"); // "owner" | "driver"

  // Feedback alerts
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Sync customers collection from Firestore
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "customers"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setCustomers(list);
        localStorage.setItem("cached_customers", JSON.stringify(list));
      },
      (err) => {
        console.error("Firestore customers sync error:", err);
        if (err.code === "permission-denied") {
          setErrorMsg(
            "Firebase Permission Denied: Firestore Rules मध्ये read/write परवानगी सुरू करा."
          );
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Search existing customers by EITHER Name OR Mobile Number
  const filteredCustomers = customers.filter((c) => {
    if (selectedCustomer) return false;
    const nameQuery = customerName.trim().toLowerCase();
    const mobileQuery = customerMobile.trim();

    if (!nameQuery && !mobileQuery) return false;

    const matchesName =
      nameQuery.length > 0 &&
      ((c.name && c.name.toLowerCase().includes(nameQuery)) ||
        (c.mobile && c.mobile.includes(nameQuery)));

    const matchesMobile =
      mobileQuery.length >= 3 && c.mobile && c.mobile.includes(mobileQuery);

    return matchesName || matchesMobile;
  });

  // Select existing customer from suggestions
  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerName(customer.name || "");
    setCustomerMobile(customer.mobile || "");
    setShowSuggestions(false);
    setErrorMsg("");
  };

  // Clear selected customer
  const handleClearSelectedCustomer = () => {
    setSelectedCustomer(null);
    setCustomerName("");
    setCustomerMobile("");
  };

  // Update Trip Rate and auto-fill Jama/Baki total amount if applicable
  const handleTripRateChange = (val) => {
    setTripRate(val);
    const nextTotal = (Number(val) || 0) * (Number(tripCount) || 0);
    if (paymentType === "jama" || paymentType === "baki") {
      setAmountValue(nextTotal > 0 ? String(nextTotal) : "");
    }
  };

  // Update Trip Count and auto-fill Jama/Baki total amount if applicable
  const handleTripCountChange = (val) => {
    setTripCount(val);
    const nextTotal = (Number(tripRate) || 0) * (Number(val) || 0);
    if (paymentType === "jama" || paymentType === "baki") {
      setAmountValue(nextTotal > 0 ? String(nextTotal) : "");
    }
  };

  // Switch payment type and prefill from Total Amount for Jama/Baki
  const handlePaymentTypeSelect = (type) => {
    setPaymentType(type);
    const currentTotal = (Number(tripRate) || 0) * (Number(tripCount) || 0);
    if (type === "jama" || type === "baki") {
      setAmountValue(currentTotal > 0 ? String(currentTotal) : "");
    } else {
      setAmountValue("");
    }
  };

  // Save Trip Entry (Firestore + Offline Queue + Auto-merge by mobile number + Optional WhatsApp)
  const handleSaveTrip = async (e, openWhatsApp = false) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSaving) return;
    setErrorMsg("");
    setSuccessMsg("");

    const cleanMobile = customerMobile.replace(/\D/g, "");
    if (!customerName.trim()) {
      setErrorMsg("कृपया ग्राहकाचे नाव टाका.");
      return;
    }
    if (cleanMobile.length !== 10) {
      setErrorMsg("मोबाईल नंबर शिवाय नोंद होणार नाही! कृपया १० अंकी नंबर टाका.");
      return;
    }

    const numericRate = Number(tripRate);
    if (!tripRate || numericRate <= 0) {
      setErrorMsg("कृपया ट्रिप दर (भाडे) टाका.");
      return;
    }

    const numericTrips = Number(tripCount);
    if (!tripCount || numericTrips <= 0) {
      setErrorMsg("कृपया किती ट्रिप झाल्या ते टाका.");
      return;
    }

    const totalAmount = numericRate * numericTrips;

    const numericAmount = Number(amountValue);
    if (!amountValue || numericAmount <= 0) {
      if (paymentType === "jama") {
        setErrorMsg("जमासाठी किती पैसे जमा केले ते टाका.");
      } else if (paymentType === "baki") {
        setErrorMsg("बाकीसाठी किती पैसे बाकी आहेत ते टाका.");
      } else {
        setErrorMsg("निमबाकीसाठी किती पैसे दिले ते टाका.");
      }
      return;
    }

    if (paymentType === "nimbaki" && numericAmount > totalAmount) {
      setErrorMsg("निमबाकी रक्कम एकूण रकमेपेक्षा जास्त असू शकत नाही.");
      return;
    }

    const timestamp = new Date().toISOString();

    let paidAmount = 0;
    let pendingAmount = 0;

    if (paymentType === "jama") {
      paidAmount = numericAmount;
      pendingAmount = Math.max(0, totalAmount - numericAmount);
    } else if (paymentType === "baki") {
      paidAmount = 0;
      pendingAmount = numericAmount;
    } else {
      paidAmount = numericAmount;
      pendingAmount = Math.max(0, totalAmount - numericAmount);
    }

    const effectiveStatus =
      paymentType === "jama" && pendingAmount > 0 ? "nimbaki" : paymentType;

    // Fetch existing customer's previous pending balance (even if typed manually)
    const matchedCustomer =
      selectedCustomer || customers.find((c) => c.mobile === cleanMobile);
    const previousPending = Number(matchedCustomer?.pendingBalance) || 0;
    const totalPending = Math.max(0, previousPending + pendingAmount);

    const savedName = customerName.trim();
    const savedExtra = extraInfo.trim();

    const tripPayload = {
      customerName: savedName,
      customerMobile: cleanMobile,
      extraInfo: savedExtra,
      tripRate: numericRate,
      tripCount: numericTrips,
      totalAmount,
      paymentStatus: effectiveStatus, // "jama" | "baki" | "nimbaki"
      paidAmount,
      pendingAmount,
      previousPending,
      totalPending,
      addedByRole: "driver",
      driverName: user?.name || "",
      driverMobile: user?.mobile || "",
      createdAt: timestamp,
      serverCreatedAt: serverTimestamp(),
    };

    const customerRef = doc(db, "customers", cleanMobile);
    const customerPayload = {
      name: savedName,
      mobile: cleanMobile,
      tripCount: increment(numericTrips),
      pendingBalance: increment(pendingAmount),
      lastTripAt: timestamp,
      updatedAt: serverTimestamp(),
    };

    setIsSaving(true);
    try {
      const tripWrite = addDoc(collection(db, "trips"), tripPayload);
      const customerWrite = setDoc(customerRef, customerPayload, {
        merge: true,
      });

      if (navigator.onLine) {
        await Promise.all([tripWrite, customerWrite]);

        // Send automatic WhatsApp receipt (non-blocking)
        fetch("/api/send-whatsapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerMobile: cleanMobile,
            customerName: savedName,
            tripCount: numericTrips,
            tripRate: numericRate,
            totalAmount,
            paidAmount,
            pendingAmount,
            totalPending,
          }),
        }).catch((waErr) => console.error("WhatsApp send failed:", waErr));
      } else {
        tripWrite.catch((err) =>
          console.error("Offline trip queue error:", err)
        );
        customerWrite.catch((err) =>
          console.error("Offline customer queue error:", err)
        );
      }

      // Open WhatsApp with pre-filled Marathi bill when WhatsApp button is clicked
      if (openWhatsApp) {
        const waLines = [
          `नमस्कार ${savedName} जी,`,
          `तुमची टँकर ट्रिप नोंदवली गेली आहे:`,
          `• ट्रिप संख्या: ${numericTrips}`,
          `• दर (१ ट्रिप): ₹${numericRate.toLocaleString("en-IN")}`,
          `• आजची एकूण रक्कम: ₹${totalAmount.toLocaleString("en-IN")}`,
          `• आज जमा: ₹${paidAmount.toLocaleString("en-IN")}`,
          `• आजची बाकी: ₹${pendingAmount.toLocaleString("en-IN")}`,
          `• एकूण बाकी (मागीलसह): ₹${totalPending.toLocaleString("en-IN")}`,
          savedExtra ? `• तपशील: ${savedExtra}` : null,
          `धन्यवाद!`,
          `- ${user?.name || "ड्रायव्हर"}`,
        ].filter(Boolean);

        const waUrl = `https://wa.me/91${cleanMobile}?text=${encodeURIComponent(
          waLines.join("\n")
        )}`;
        const opened = window.open(waUrl, "_blank");
        if (!opened) {
          window.location.href = waUrl;
        }
      }

      // Update local customer cache immediately
      const existingIndex = customers.findIndex(
        (c) => c.mobile === cleanMobile
      );
      let updatedCustomers;
      if (existingIndex > -1) {
        updatedCustomers = [...customers];
        updatedCustomers[existingIndex] = {
          ...updatedCustomers[existingIndex],
          name: savedName,
          tripCount:
            (updatedCustomers[existingIndex].tripCount || 0) + numericTrips,
          pendingBalance: totalPending,
        };
      } else {
        updatedCustomers = [
          ...customers,
          {
            id: cleanMobile,
            name: savedName,
            mobile: cleanMobile,
            tripCount: numericTrips,
            pendingBalance: totalPending,
          },
        ];
      }
      setCustomers(updatedCustomers);
      localStorage.setItem("cached_customers", JSON.stringify(updatedCustomers));

      // Add to recent local logs
      const paymentLabel =
        effectiveStatus === "jama"
          ? `जमा: ₹${paidAmount}`
          : effectiveStatus === "baki"
          ? `बाकी: ₹${pendingAmount}`
          : `निमबाकी (₹${paidAmount} जमा • ₹${pendingAmount} बाकी)`;

      const newLog = {
        id: Date.now(),
        type: "trip",
        title: `${savedName} (${cleanMobile})`,
        subtitle: `दर: ₹${numericRate} × ${numericTrips} ट्रिप = ₹${totalAmount} • ${paymentLabel}${
          totalPending > 0 ? ` • एकूण बाकी: ₹${totalPending}` : ""
        }${savedExtra ? ` • ${savedExtra}` : ""}`,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      const nextLogs = [newLog, ...recentLogs].slice(0, 10);
      setRecentLogs(nextLogs);
      localStorage.setItem("driver_recent_logs", JSON.stringify(nextLogs));

      // Reset form
      setSelectedCustomer(null);
      setCustomerName("");
      setCustomerMobile("");
      setExtraInfo("");
      setTripRate("");
      setTripCount("1");
      setPaymentType("jama");
      setAmountValue("");
      setSuccessMsg(
        navigator.onLine
          ? "ट्रिपची नोंद Firebase मध्ये यशस्वीरित्या जतन झाली!"
          : "ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये जाईल."
      );
    } catch (err) {
      console.error("Trip save failed:", err);
      if (err.code === "permission-denied") {
        setErrorMsg(
          "Firebase Permission Denied: Firestore Rules तपासा, डेटा सेव्ह झाला नाही."
        );
      } else {
        setErrorMsg("डेटा सेव्ह करताना त्रुटी आली: " + err.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Save Expense Entry (Diesel / Other with Owner vs Driver split)
  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setErrorMsg("");
    setSuccessMsg("");

    if (!expenseAmount || Number(expenseAmount) <= 0) {
      setErrorMsg("कृपया खर्चाची योग्य रक्कम टाका.");
      return;
    }

    const timestamp = new Date().toISOString();
    const numericAmount = Number(expenseAmount);

    const expensePayload = {
      category: expenseCategory,
      details: expenseDetails.trim(),
      amount: numericAmount,
      paidBy: paidBy, // "owner" | "driver"
      driverName: user?.name || "",
      driverMobile: user?.mobile || "",
      createdAt: timestamp,
      serverCreatedAt: serverTimestamp(),
    };

    setIsSaving(true);
    try {
      const expenseWrite = addDoc(collection(db, "expenses"), expensePayload);

      if (navigator.onLine) {
        await expenseWrite;
      } else {
        expenseWrite.catch((err) =>
          console.error("Offline expense queue error:", err)
        );
      }

      const payerLabel = paidBy === "owner" ? "मालक" : "ड्रायव्हर";
      const newLog = {
        id: Date.now(),
        type: "expense",
        title: `${expenseCategory} - ₹${numericAmount}`,
        subtitle: `पैसे दिले: ${payerLabel}${
          expenseDetails.trim() ? ` • ${expenseDetails.trim()}` : ""
        }`,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      const nextLogs = [newLog, ...recentLogs].slice(0, 10);
      setRecentLogs(nextLogs);
      localStorage.setItem("driver_recent_logs", JSON.stringify(nextLogs));

      // Reset expense form
      setExpenseCategory("डिझेल");
      setExpenseDetails("");
      setExpenseAmount("");
      setPaidBy("driver");
      setSuccessMsg(
        navigator.onLine
          ? "खर्चाची नोंद Firebase मध्ये यशस्वीरित्या जतन झाली!"
          : "ऑफलाईन जतन झाले! इंटरनेट आल्यावर आपोआप Firebase मध्ये जाईल."
      );
    } catch (err) {
      console.error("Expense save failed:", err);
      if (err.code === "permission-denied") {
        setErrorMsg(
          "Firebase Permission Denied: Firestore Rules तपासा, खर्च सेव्ह झाला नाही."
        );
      } else {
        setErrorMsg("खर्च सेव्ह करताना त्रुटी आली: " + err.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const expenseCategories = ["डिझेल", "टोल", "दुरुस्ती / पंक्चर", "इतर खर्च"];

  // Dynamic styling and labels for Jama / Baki / Nimbaki amount box
  const paymentBoxConfig = {
    jama: {
      wrapper: "bg-emerald-500/10 border-emerald-500/30",
      labelColor: "text-emerald-300",
      labelText: "जमा - किती पैसे जमा केले? (₹)",
      inputBorder: "border-emerald-500/40 focus-within:border-emerald-400",
      iconColor: "text-emerald-400",
      placeholder: "जमा केलेली रक्कम टाका किंवा बोला",
    },
    baki: {
      wrapper: "bg-rose-500/10 border-rose-500/30",
      labelColor: "text-rose-300",
      labelText: "बाकी - किती पैसे बाकी आहेत? (₹)",
      inputBorder: "border-rose-500/40 focus-within:border-rose-400",
      iconColor: "text-rose-400",
      placeholder: "बाकी रक्कम टाका किंवा बोला",
    },
    nimbaki: {
      wrapper: "bg-amber-500/10 border-amber-500/30",
      labelColor: "text-amber-300",
      labelText: "निमबाकी - किती पैसे दिले? (₹)",
      inputBorder: "border-amber-500/40 focus-within:border-amber-400",
      iconColor: "text-amber-400",
      placeholder: "दिलेली रक्कम टाका किंवा बोला",
    },
  }[paymentType];

  // Auto-calculated Total Amount & remaining balance preview for Nimbaki
  const numericRatePreview = Number(tripRate) || 0;
  const numericTripsPreview = Number(tripCount) || 0;
  const totalAmountPreview = numericRatePreview * numericTripsPreview;
  const numericPaidPreview = Number(amountValue) || 0;
  const remainingNimbakiPreview =
    paymentType === "nimbaki" && totalAmountPreview > 0
      ? Math.max(0, totalAmountPreview - numericPaidPreview)
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6">
      <div className="max-w-xl mx-auto">
        {/* Top Driver Header */}
        <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                {user?.name}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                ड्रायव्हर • +91 {user?.mobile}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
                isOnline
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                  : "bg-amber-500/15 text-amber-300 border border-amber-500/20"
              }`}
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              {isOnline ? "ऑनलाईन" : "ऑफलाईन"}
            </span>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>बाहेर पडा</span>
            </button>
          </div>
        </header>

        {/* Two Main Navigation Tabs */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab("trip");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 border transition cursor-pointer ${
              activeTab === "trip"
                ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg"
                : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
            }`}
          >
            <Route className="w-5 h-5" />
            ट्रिप नोंदवा
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("expense");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 border transition cursor-pointer ${
              activeTab === "expense"
                ? "bg-amber-500 text-slate-950 border-amber-400 shadow-lg"
                : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
            }`}
          >
            <Fuel className="w-5 h-5" />
            खर्च नोंदवा
          </button>
        </div>

        {/* Voice Listening Status Banner */}
        {activeMicField && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
            <Mic className="w-4 h-4 text-red-400" />
            <span>माईक चालू आहे... कृपया स्पष्ट बोला</span>
          </div>
        )}

        {/* Alerts */}
        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: TRIP ENTRY FORM */}
        {activeTab === "trip" && (
          <form
            onSubmit={(e) => handleSaveTrip(e, false)}
            className="mt-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  नवीन ट्रिप माहिती भरा
                </h2>
              </div>
              <span className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                माईकने बोलून भरा
              </span>
            </div>

            {/* Important Warning Box */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-100 leading-relaxed">
                <p className="font-bold text-amber-300 mb-0.5">
                  महत्त्वाची सूचना:
                </p>
                <p>
                  ग्राहकाला विचारा आधी ट्रिप टाकलेली आहे का? असेल तर त्यांचा{" "}
                  <span className="font-bold underline text-white">
                    पहिला (जुना) मोबाईल नंबर
                  </span>{" "}
                  घ्या आणि खालील यादीत{" "}
                  <span className="font-bold text-white">
                    नाव किंवा नंबरवर क्लिक करा
                  </span>
                  , म्हणजे जुना डेटा उघडेल.
                </p>
              </div>
            </div>

            {/* Selected Existing Customer Summary Card */}
            {selectedCustomer && (
              <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5 text-sky-400" />
                  </div>
                  <div>
                    <p className="text-xs text-sky-300 font-medium">
                      जुना ग्राहक निवडला आहे
                    </p>
                    <p className="text-base font-bold text-white">
                      {selectedCustomer.name}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      मोबाईल: {selectedCustomer.mobile} •{" "}
                      <span className="text-amber-400 font-bold">
                        मागील एकूण ट्रिप: {selectedCustomer.tripCount || 0}
                      </span>
                      {" • "}
                      <span className="text-rose-400 font-bold">
                        मागील बाकी: ₹
                        {(selectedCustomer.pendingBalance || 0).toLocaleString(
                          "en-IN"
                        )}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearSelectedCustomer}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title="ग्राहक बदला"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Customer Name Input + Voice Mic */}
            <div className="relative">
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                ग्राहक नाव
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="ग्राहकाचे नाव टाका किंवा बोला"
                  value={customerName}
                  disabled={Boolean(selectedCustomer)}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setShowSuggestions(true);
                  }}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
                <VoiceMicButton
                  fieldId="customerName"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  disabled={Boolean(selectedCustomer)}
                  onError={setErrorMsg}
                  onTranscript={(text) => {
                    setCustomerName(text);
                    setShowSuggestions(true);
                  }}
                />
              </div>
            </div>

            {/* Mobile Number Input + "No Mobile, No Entry" Warning + Voice Mic */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-sm font-medium text-slate-200">
                  मोबाईल नंबर <span className="text-red-400">*</span>
                </label>
                <span className="text-[11px] font-semibold text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-md">
                  मोबाईल नंबर शिवाय नोंद होणार नाही
                </span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-emerald-500">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="१० अंकी मोबाईल नंबर टाका किंवा बोला"
                  value={customerMobile}
                  disabled={Boolean(selectedCustomer)}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setCustomerMobile(e.target.value.replace(/\D/g, ""));
                    setShowSuggestions(true);
                  }}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
                <VoiceMicButton
                  fieldId="customerMobile"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  isNumeric={true}
                  disabled={Boolean(selectedCustomer)}
                  onError={setErrorMsg}
                  onTranscript={(digits) => {
                    setCustomerMobile(digits.slice(0, 10));
                    setShowSuggestions(true);
                  }}
                />
              </div>
            </div>

            {/* Auto-Suggestions Dropdown (Matches either Name OR Mobile Number) */}
            {showSuggestions && filteredCustomers.length > 0 && (
              <div className="bg-slate-950 border border-sky-500/40 rounded-xl overflow-hidden shadow-2xl divide-y divide-slate-800">
                <div className="px-3.5 py-2 bg-sky-500/15 text-xs font-semibold text-sky-300">
                  जुने ग्राहक सापडले — डेटा उघडण्यासाठी नाव किंवा नंबरवर क्लिक करा:
                </div>
                {filteredCustomers.map((cust) => (
                  <button
                    key={cust.id || cust.mobile}
                    type="button"
                    onClick={() => handleSelectCustomer(cust)}
                    className="w-full text-left px-3.5 py-3 hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">
                        {cust.name}
                      </p>
                      <p className="text-xs text-sky-400 font-medium mt-0.5">
                        {cust.mobile}
                        {(cust.pendingBalance || 0) > 0 && (
                          <span className="text-rose-400 ml-2">
                            • बाकी: ₹{cust.pendingBalance.toLocaleString("en-IN")}
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                      एकूण ट्रिप: {cust.tripCount || 0}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Extra Info Column + Voice Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                अजून माहिती
              </label>
              <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-emerald-500">
                <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
                <textarea
                  rows={2}
                  placeholder="ठिकाण, खेपा किंवा इतर माहिती लिहा किंवा बोला"
                  value={extraInfo}
                  onChange={(e) => setExtraInfo(e.target.value)}
                  className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="extraInfo"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  onError={setErrorMsg}
                  onTranscript={(text) =>
                    setExtraInfo((prev) => (prev ? `${prev} ${text}` : text))
                  }
                />
              </div>
            </div>

            {/* Trip Rate (एक ट्रिप दर / भाडे) + Voice Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                ट्रिप दर / भाडे (१ ट्रिप) (₹){" "}
                <span className="text-red-400">*</span>
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-sky-500/40 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
                <IndianRupee className="w-4 h-4 text-sky-400 shrink-0" />
                <input
                  type="number"
                  min="1"
                  placeholder="१ ट्रिप कितीला ठरली ती रक्कम टाका किंवा बोला"
                  value={tripRate}
                  onChange={(e) => handleTripRateChange(e.target.value)}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="driverTripRate"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  isNumeric={true}
                  onError={setErrorMsg}
                  onTranscript={(digits) => handleTripRateChange(digits)}
                />
              </div>
            </div>

            {/* Trip Count (किती ट्रिप झाल्या?) + Voice Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                किती ट्रिप झाल्या? (ट्रिप संख्या){" "}
                <span className="text-red-400">*</span>
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-sky-500/40 rounded-xl px-3 py-1.5 focus-within:border-sky-400">
                <Hash className="w-4 h-4 text-sky-400 shrink-0" />
                <input
                  type="number"
                  min="1"
                  placeholder="एकूण ट्रिप संख्या टाका किंवा बोला (उदा. 4)"
                  value={tripCount}
                  onChange={(e) => handleTripCountChange(e.target.value)}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="driverTripCount"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  isNumeric={true}
                  onError={setErrorMsg}
                  onTranscript={(digits) => handleTripCountChange(digits)}
                />
              </div>

              {/* Total Amount Display */}
              {totalAmountPreview > 0 && (
                <div className="mt-2.5 px-3.5 py-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-sky-200 font-medium">
                    एकूण रक्कम (₹{numericRatePreview.toLocaleString("en-IN")} ×{" "}
                    {numericTripsPreview} ट्रिप):
                  </span>
                  <span className="text-base font-bold text-emerald-400">
                    ₹{totalAmountPreview.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            {/* Paise (3 Sections: Jama, Baki, Nimbaki) */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                पैसे
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePaymentTypeSelect("jama")}
                  className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    paymentType === "jama"
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  जमा
                </button>

                <button
                  type="button"
                  onClick={() => handlePaymentTypeSelect("baki")}
                  className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    paymentType === "baki"
                      ? "bg-rose-500 text-white border-rose-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  बाकी
                </button>

                <button
                  type="button"
                  onClick={() => handlePaymentTypeSelect("nimbaki")}
                  className={`py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    paymentType === "nimbaki"
                      ? "bg-amber-500 text-slate-950 border-amber-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  निमबाकी
                </button>
              </div>
            </div>

            {/* Amount Box for Jama, Baki & Nimbaki + Voice Mic */}
            <div className={`p-3.5 rounded-xl border ${paymentBoxConfig.wrapper}`}>
              <label
                className={`block text-sm font-semibold mb-1.5 ${paymentBoxConfig.labelColor}`}
              >
                {paymentBoxConfig.labelText}
              </label>
              <div
                className={`flex items-center gap-2 bg-slate-950 border rounded-xl px-3 py-1.5 ${paymentBoxConfig.inputBorder}`}
              >
                <IndianRupee
                  className={`w-4 h-4 shrink-0 ${paymentBoxConfig.iconColor}`}
                />
                <input
                  type="number"
                  min="1"
                  placeholder={paymentBoxConfig.placeholder}
                  value={amountValue}
                  onChange={(e) => setAmountValue(e.target.value)}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="amountValue"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  isNumeric={true}
                  onError={setErrorMsg}
                  onTranscript={(digits) => setAmountValue(digits)}
                />
              </div>

              {/* Remaining balance helper for Nimbaki */}
              {paymentType === "nimbaki" && totalAmountPreview > 0 && (
                <p className="text-xs text-amber-200 mt-2 font-medium">
                  उरलेली बाकी रक्कम:{" "}
                  <span className="font-bold text-rose-300">
                    ₹{remainingNimbakiPreview.toLocaleString("en-IN")}
                  </span>
                </p>
              )}
            </div>

            {/* Save & Save + WhatsApp Buttons Side by Side */}
            <div className="grid grid-cols-2 gap-2.5 mt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm sm:text-base py-3.5 px-3 rounded-xl transition cursor-pointer"
              >
                {isSaving ? "जतन करत आहे..." : "ट्रिप जतन करा"}
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={(e) => handleSaveTrip(e, true)}
                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold text-sm sm:text-base py-3.5 px-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{isSaving ? "जतन..." : "जतन + WhatsApp"}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: EXPENSE ENTRY FORM (DIESEL & OTHER EXPENSES) */}
        {activeTab === "expense" && (
          <form
            onSubmit={handleSaveExpense}
            className="mt-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                डिझेल आणि इतर खर्च नोंदवा
              </h2>
              <span className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                माईकने बोलून भरा
              </span>
            </div>

            {/* Expense Category Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                खर्चाचा प्रकार निवडा
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {expenseCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setExpenseCategory(cat)}
                    className={`py-2.5 px-3 rounded-xl font-semibold text-sm border transition cursor-pointer ${
                      expenseCategory === cat
                        ? "bg-amber-500 text-slate-950 border-amber-400"
                        : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Expense Amount + Voice Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                खर्चाची रक्कम (₹)
              </label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-amber-500">
                <IndianRupee className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="number"
                  min="1"
                  placeholder="रक्कम टाका किंवा बोला (उदा. 2000)"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="expenseAmount"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  isNumeric={true}
                  onError={setErrorMsg}
                  onTranscript={(digits) => setExpenseAmount(digits)}
                />
              </div>
            </div>

            {/* Who Paid: Owner vs Driver */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-amber-400" />
                पैसे कोणी दिले?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaidBy("owner")}
                  className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    paidBy === "owner"
                      ? "bg-sky-500 text-slate-950 border-sky-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  मालक (Owner)
                </button>

                <button
                  type="button"
                  onClick={() => setPaidBy("driver")}
                  className={`py-3.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                    paidBy === "driver"
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  ड्रायव्हर (Driver)
                </button>
              </div>
            </div>

            {/* Extra Details for Expense + Voice Mic */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                अजून माहिती (ऐच्छिक)
              </label>
              <div className="flex items-start gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 focus-within:border-amber-500">
                <FileText className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
                <textarea
                  rows={2}
                  placeholder="उदा. किती लिटर डिझेल, पंपाचे नाव किंवा बोला"
                  value={expenseDetails}
                  onChange={(e) => setExpenseDetails(e.target.value)}
                  className="w-full bg-transparent py-1 text-sm text-white placeholder-slate-500 focus:outline-none"
                />
                <VoiceMicButton
                  fieldId="expenseDetails"
                  activeMicField={activeMicField}
                  setActiveMicField={setActiveMicField}
                  onError={setErrorMsg}
                  onTranscript={(text) =>
                    setExpenseDetails((prev) =>
                      prev ? `${prev} ${text}` : text
                    )
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-base py-3.5 rounded-xl transition cursor-pointer mt-2"
            >
              {isSaving ? "जतन करत आहे..." : "खर्च जतन करा"}
            </button>
          </form>
        )}

        {/* Recent Saved Entries List */}
        {recentLogs.length > 0 && (
          <div className="mt-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-slate-400 mb-3">
              आजच्या जतन केलेल्या नोंदी
            </h3>
            <div className="space-y-2.5">
              {recentLogs.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0">
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
