// import { useState } from "react";
// import { signInWithEmailAndPassword } from "firebase/auth";
// import { doc, setDoc } from "firebase/firestore";
// import { auth, db } from "../firebase";
// import { ShieldCheck, User, Phone, Lock, Eye, EyeOff } from "lucide-react";

// export default function OwnerLogin({ onLoginSuccess }) {
//   const [name, setName] = useState("");
//   const [mobile, setMobile] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleOwnerLogin = async (e) => {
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
//     if (!password) {
//       setError("Please enter your password.");
//       return;
//     }

//     setLoading(true);
//     try {
//       // Convert mobile number to internal email format for Firebase Auth
//       const internalEmail = `${cleanMobile}@owner.local`;
//       const userCredential = await signInWithEmailAndPassword(
//         auth,
//         internalEmail,
//         password
//       );

//       const ownerData = {
//         uid: userCredential.user.uid,
//         role: "owner",
//         name: name.trim(),
//         mobile: cleanMobile,
//         lastLogin: new Date().toISOString(),
//       };

//       // Save owner profile to Firestore (supports offline queueing)
//       try {
//         await setDoc(doc(db, "owners", cleanMobile), ownerData, {
//           merge: true,
//         });
//       } catch (dbErr) {
//         console.warn("Firestore sync queued:", dbErr);
//       }

//       // Persist session locally for offline access
//       localStorage.setItem("transport_app_user", JSON.stringify(ownerData));
//       onLoginSuccess(ownerData);
//     } catch (err) {
//       if (
//         err.code === "auth/invalid-credential" ||
//         err.code === "auth/user-not-found" ||
//         err.code === "auth/wrong-password"
//       ) {
//         setError("Invalid mobile number or password. Contact your administrator.");
//       } else if (err.code === "auth/network-request-failed") {
//         setError("An active internet connection is required for first-time login.");
//       } else {
//         setError("Login failed: " + err.message);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
//       <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
//         {/* Header */}
//         <div className="flex flex-col items-center text-center mb-6">
//           <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-3">
//             <ShieldCheck className="w-8 h-8 text-amber-400" />
//           </div>
//           <h1 className="text-2xl font-bold tracking-tight">Owner Portal</h1>
//           <p className="text-sm text-slate-400 mt-1">
//             Sign in to manage fleet operations, drivers, and expenses
//           </p>
//         </div>

//         {/* Error Alert */}
//         {error && (
//           <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
//             {error}
//           </div>
//         )}

//         {/* Login Form */}
//         <form onSubmit={handleOwnerLogin} className="space-y-4">
//           {/* Owner Name */}
//           <div>
//             <label className="block text-xs font-medium text-slate-300 mb-1.5">
//               Full Name
//             </label>
//             <div className="relative">
//               <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//               <input
//                 type="text"
//                 placeholder="Enter your full name"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
//               />
//             </div>
//           </div>

//           {/* Mobile Number */}
//           <div>
//             <label className="block text-xs font-medium text-slate-300 mb-1.5">
//               Registered Mobile Number
//             </label>
//             <div className="relative">
//               <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//               <input
//                 type="tel"
//                 maxLength={10}
//                 placeholder="10-digit mobile number"
//                 value={mobile}
//                 onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
//               />
//             </div>
//           </div>

//           {/* Password */}
//           <div>
//             <label className="block text-xs font-medium text-slate-300 mb-1.5">
//               Password
//             </label>
//             <div className="relative">
//               <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//               <input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Enter administrator password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
//               >
//                 {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//               </button>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer mt-2"
//           >
//             {loading ? "Signing in..." : "Sign In"}
//           </button>
//         </form>

//         <p className="text-center text-xs text-slate-500 mt-6">
//           Contact the system administrator to provision an owner account
//         </p>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { ShieldCheck, User, Phone, Lock, Eye, EyeOff } from "lucide-react";

export default function OwnerLogin({ onLoginSuccess }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleOwnerLogin = async (e) => {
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
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      // Convert mobile number to internal email format for Firebase Auth
      const internalEmail = `${cleanMobile}@owner.local`;
      const userCredential = await signInWithEmailAndPassword(
        auth,
        internalEmail,
        password
      );

      const ownerData = {
        uid: userCredential.user.uid,
        role: "owner",
        name: name.trim(),
        mobile: cleanMobile,
        lastLogin: new Date().toISOString(),
      };

      // Save owner profile to Firestore before completing login
      await setDoc(
        doc(db, "owners", cleanMobile),
        {
          ...ownerData,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Persist session locally for offline access
      localStorage.setItem("transport_app_user", JSON.stringify(ownerData));
      onLoginSuccess(ownerData);
    } catch (err) {
      console.error("Owner login / Firestore error:", err);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid mobile number or password. Contact your administrator.");
      } else if (err.code === "auth/network-request-failed") {
        setError("An active internet connection is required for first-time login.");
      } else if (err.code === "permission-denied") {
        setError(
          "Firebase permission denied: Firestore Rules mein read/write allow karein."
        );
      } else {
        setError("Login failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-3">
            <ShieldCheck className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Owner Portal</h1>
          <p className="text-sm text-slate-400 mt-1">
            Sign in to manage fleet operations, drivers, and expenses
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleOwnerLogin} className="space-y-4">
          {/* Owner Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Registered Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter administrator password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-3 rounded-xl transition cursor-pointer mt-2"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          Contact the system administrator to provision an owner account
        </p>
      </div>
    </div>
  );
}