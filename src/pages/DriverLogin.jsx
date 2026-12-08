// import { useState, useEffect } from "react";
// import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
// import { doc, setDoc, collection, addDoc } from "firebase/firestore";
// import { auth, db } from "../firebase";
// import {
//   Truck,
//   User,
//   Phone,
//   KeyRound,
//   ArrowLeft,
//   CheckCircle2,
// } from "lucide-react";

// export default function DriverLogin({ onLoginSuccess, onBack }) {
//   const [step, setStep] = useState("phone"); // "phone" | "otp"
//   const [name, setName] = useState("");
//   const [mobile, setMobile] = useState("");
//   const [otp, setOtp] = useState("");
//   const [confirmationResult, setConfirmationResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [statusText, setStatusText] = useState("");
//   const [error, setError] = useState("");

//   // Clean up reCAPTCHA instance and DOM container safely
//   const resetRecaptcha = () => {
//     if (window.recaptchaVerifier) {
//       try {
//         window.recaptchaVerifier.clear();
//       } catch (e) {
//         console.warn("reCAPTCHA clear warning:", e);
//       }
//       window.recaptchaVerifier = null;
//     }
//     const container = document.getElementById("recaptcha-container");
//     if (container) {
//       container.innerHTML = "";
//     }
//   };

//   useEffect(() => {
//     return () => {
//       resetRecaptcha();
//     };
//   }, []);

//   // Step 1: Send OTP
//   const handleSendOtp = async (e) => {
//     e.preventDefault();
//     setError("");

//     const cleanMobile = mobile.replace(/\D/g, "");
//     if (!name.trim()) {
//       setError("Please enter your full name.");
//       return;
//     }
//     if (cleanMobile.length !== 10) {
//       setError("Please enter a valid 10-digit mobile number.");
//       return;
//     }
//     if (!navigator.onLine) {
//       setError("An active internet connection is required to receive OTP.");
//       return;
//     }

//     setLoading(true);
//     setStatusText("Sending OTP...");

//     try {
//       resetRecaptcha();

//       window.recaptchaVerifier = new RecaptchaVerifier(
//         auth,
//         "recaptcha-container",
//         {
//           size: "invisible",
//         }
//       );

//       const fullPhoneNumber = `+91${cleanMobile}`;
//       const confirmation = await signInWithPhoneNumber(
//         auth,
//         fullPhoneNumber,
//         window.recaptchaVerifier
//       );

//       setConfirmationResult(confirmation);
//       setStep("otp");
//     } catch (err) {
//       console.error("OTP send error:", err);
//       resetRecaptcha();
//       if (err.code === "auth/invalid-phone-number") {
//         setError("Invalid phone number format.");
//       } else if (err.code === "auth/too-many-requests") {
//         setError("Too many OTP attempts. Please try again later.");
//       } else if (err.code === "auth/billing-not-enabled") {
//         setError(
//           "SMS billing is not enabled. Use a test phone number configured in Firebase."
//         );
//       } else {
//         setError("Failed to send OTP: " + err.message);
//       }
//     } finally {
//       setLoading(false);
//       setStatusText("");
//     }
//   };

//   // Step 2: Verify OTP & login immediately
//   const handleVerifyOtp = async (e) => {
//     e.preventDefault();
//     setError("");

//     const cleanOtp = otp.replace(/\D/g, "");
//     if (cleanOtp.length !== 6) {
//       setError("Please enter the 6-digit OTP.");
//       return;
//     }
//     if (!confirmationResult) {
//       setError("Session expired. Please request a new OTP.");
//       setStep("phone");
//       return;
//     }

//     setLoading(true);
//     setStatusText("Verifying...");

//     try {
//       const userCredential = await confirmationResult.confirm(cleanOtp);
//       const cleanMobile = mobile.replace(/\D/g, "");
//       const loginTimestamp = new Date().toISOString();

//       const driverData = {
//         uid: userCredential.user.uid,
//         role: "driver",
//         name: name.trim(),
//         mobile: cleanMobile,
//         lastLogin: loginTimestamp,
//       };

//       // Save locally and enter immediately without waiting for network sync
//       localStorage.setItem("transport_app_user", JSON.stringify(driverData));
//       onLoginSuccess(driverData);

//       // Sync driver profile and login record to Firestore in the background
//       setDoc(doc(db, "drivers", cleanMobile), driverData, {
//         merge: true,
//       }).catch((dbErr) => console.warn("Driver profile sync queued:", dbErr));

//       addDoc(collection(db, "driver_login_logs"), driverData).catch((dbErr) =>
//         console.warn("Login log sync queued:", dbErr)
//       );
//     } catch (err) {
//       console.error("OTP verify error:", err);
//       if (err.code === "auth/invalid-verification-code") {
//         setError("Incorrect OTP. Please check and try again.");
//       } else if (err.code === "auth/code-expired") {
//         setError("OTP has expired. Please request a new code.");
//       } else {
//         setError("Verification failed: " + err.message);
//       }
//       setLoading(false);
//       setStatusText("");
//     }
//   };

//   return (
//     <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
//       <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
//         {/* Back Button */}
//         <button
//           type="button"
//           onClick={onBack}
//           className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-5 cursor-pointer"
//         >
//           <ArrowLeft className="w-4 h-4" />
//           Switch Role
//         </button>

//         {/* Header */}
//         <div className="flex flex-col items-center text-center mb-6">
//           <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-3">
//             <Truck className="w-8 h-8 text-emerald-400" />
//           </div>
//           <h1 className="text-2xl font-bold tracking-tight">Driver Login</h1>
//           <p className="text-sm text-slate-400 mt-1">
//             {step === "phone"
//               ? "Enter your name and mobile number to receive an OTP"
//               : `Enter the 6-digit OTP sent to +91 ${mobile}`}
//           </p>
//         </div>

//         {/* Error Alert */}
//         {error && (
//           <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
//             {error}
//           </div>
//         )}

//         {/* Step 1: Name & Mobile Number */}
//         {step === "phone" ? (
//           <form onSubmit={handleSendOtp} className="space-y-4">
//             <div>
//               <label className="block text-xs font-medium text-slate-300 mb-1.5">
//                 Driver Full Name
//               </label>
//               <div className="relative">
//                 <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//                 <input
//                   type="text"
//                   placeholder="Enter your full name"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-xs font-medium text-slate-300 mb-1.5">
//                 Mobile Number
//               </label>
//               <div className="relative">
//                 <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//                 <span className="text-sm text-slate-400 absolute left-10 top-1/2 -translate-y-1/2">
//                   +91
//                 </span>
//                 <input
//                   type="tel"
//                   maxLength={10}
//                   placeholder="10-digit mobile number"
//                   value={mobile}
//                   onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
//                   className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-[72px] pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer mt-2"
//             >
//               {loading ? statusText || "Sending OTP..." : "Send OTP"}
//             </button>
//           </form>
//         ) : (
//           /* Step 2: 6-Digit OTP Entry */
//           <form onSubmit={handleVerifyOtp} className="space-y-4">
//             <div>
//               <label className="block text-xs font-medium text-slate-300 mb-1.5">
//                 Enter 6-Digit OTP
//               </label>
//               <div className="relative">
//                 <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//                 <input
//                   type="tel"
//                   maxLength={6}
//                   placeholder="••••••"
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
//                   className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-center tracking-[0.5em] text-lg font-bold text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
//             >
//               <CheckCircle2 className="w-5 h-5" />
//               {loading ? statusText || "Verifying..." : "Verify & Login"}
//             </button>

//             <button
//               type="button"
//               disabled={loading}
//               onClick={() => {
//                 setStep("phone");
//                 setOtp("");
//                 setError("");
//                 resetRecaptcha();
//               }}
//               className="w-full text-xs text-slate-400 hover:text-white py-2 cursor-pointer"
//             >
//               Change mobile number or resend OTP
//             </button>
//           </form>
//         )}

//         {/* Invisible reCAPTCHA container */}
//         <div id="recaptcha-container"></div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import {
  doc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import {
  Truck,
  User,
  Phone,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

export default function DriverLogin({ onLoginSuccess, onBack }) {
  const [step, setStep] = useState("phone"); // "phone" | "otp"
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");

  // Clean up reCAPTCHA instance and DOM container safely
  const resetRecaptcha = () => {
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (e) {
        console.warn("reCAPTCHA clear warning:", e);
      }
      window.recaptchaVerifier = null;
    }
    const container = document.getElementById("recaptcha-container");
    if (container) {
      container.innerHTML = "";
    }
  };

  useEffect(() => {
    return () => {
      resetRecaptcha();
    };
  }, []);

  // Step 1: Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");

    const cleanMobile = mobile.replace(/\D/g, "");
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (cleanMobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!navigator.onLine) {
      setError("An active internet connection is required to receive OTP.");
      return;
    }

    setLoading(true);
    setStatusText("Sending OTP...");

    try {
      resetRecaptcha();

      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        {
          size: "normal",
        }
      );

      const fullPhoneNumber = `+91${cleanMobile}`;
      const confirmation = await signInWithPhoneNumber(
        auth,
        fullPhoneNumber,
        window.recaptchaVerifier
      );

      setConfirmationResult(confirmation);
      setStep("otp");
    } catch (err) {
      console.error("OTP send error:", err);
      resetRecaptcha();
      if (err.code === "auth/invalid-phone-number") {
        setError("Invalid phone number format.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many OTP attempts. Please try again later.");
      } else if (err.code === "auth/billing-not-enabled") {
        setError(
          "SMS billing is not enabled. Use a test phone number configured in Firebase."
        );
      } else {
        setError("Failed to send OTP: " + err.message);
      }
    } finally {
      setLoading(false);
      setStatusText("");
    }
  };

  // Step 2: Verify OTP & save driver profile to Firestore
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    const cleanOtp = otp.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    if (!confirmationResult) {
      setError("Session expired. Please request a new OTP.");
      setStep("phone");
      return;
    }

    setLoading(true);
    setStatusText("Verifying & saving...");

    try {
      const userCredential = await confirmationResult.confirm(cleanOtp);
      const cleanMobile = mobile.replace(/\D/g, "");
      const loginTimestamp = new Date().toISOString();

      const driverData = {
        uid: userCredential.user.uid,
        role: "driver",
        name: name.trim(),
        mobile: cleanMobile,
        phone: `+91${cleanMobile}`,
        lastLogin: loginTimestamp,
        updatedAt: serverTimestamp(),
      };

      // Save driver profile to Firestore before navigating away
      await setDoc(doc(db, "drivers", cleanMobile), driverData, {
        merge: true,
      });

      // Log login entry (non-blocking)
      addDoc(collection(db, "driver_login_logs"), {
        uid: userCredential.user.uid,
        name: name.trim(),
        mobile: cleanMobile,
        lastLogin: loginTimestamp,
        createdAt: serverTimestamp(),
      }).catch((logErr) => console.error("Login log error:", logErr));

      const localUser = {
        uid: userCredential.user.uid,
        role: "driver",
        name: name.trim(),
        mobile: cleanMobile,
        lastLogin: loginTimestamp,
      };

      localStorage.setItem("transport_app_user", JSON.stringify(localUser));
      onLoginSuccess(localUser);
    } catch (err) {
      console.error("OTP / Firestore save error:", err);
      if (err.code === "auth/invalid-verification-code") {
        setError("Incorrect OTP. Please check and try again.");
      } else if (err.code === "auth/code-expired") {
        setError("OTP has expired. Please request a new code.");
      } else if (err.code === "permission-denied") {
        setError(
          "Firebase permission denied: Firestore Rules mein write allow karein."
        );
      } else {
        setError("Failed: " + err.message);
      }
      setLoading(false);
      setStatusText("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Switch Role
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-3">
            <Truck className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Driver Login</h1>
          <p className="text-sm text-slate-400 mt-1">
            {step === "phone"
              ? "Enter your name and mobile number to receive an OTP"
              : `Enter the 6-digit OTP sent to +91 ${mobile}`}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Step 1: Name & Mobile Number */}
        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Driver Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <span className="text-sm text-slate-400 absolute left-10 top-1/2 -translate-y-1/2">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-[72px] pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer mt-2"
            >
              {loading ? statusText || "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          /* Step 2: 6-Digit OTP Entry */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Enter 6-Digit OTP
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  maxLength={6}
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-center tracking-[0.5em] text-lg font-bold text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              {loading ? statusText || "Verifying..." : "Verify & Login"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep("phone");
                setOtp("");
                setError("");
                resetRecaptcha();
              }}
              className="w-full text-xs text-slate-400 hover:text-white py-2 cursor-pointer"
            >
              Change mobile number or resend OTP
            </button>
          </form>
        )}

        {/* Invisible reCAPTCHA container */}
        <div id="recaptcha-container"></div>
      </div>
    </div>
  );
}
