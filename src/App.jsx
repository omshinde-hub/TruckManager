// import { useState, useEffect } from "react";
// import { signOut } from "firebase/auth";
// import { auth } from "./firebase";
// import RoleSelect from "./pages/RoleSelect";
// import OwnerLogin from "./pages/OwnerLogin";
// import OwnerLanding from "./pages/OwnerLanding";
// import DriverLogin from "./pages/DriverLogin";
// import DriverLanding from "./pages/DriverLanding";
// import { ArrowLeft } from "lucide-react";

// function getSavedUser() {
//   try {
//     const saved = localStorage.getItem("transport_app_user");
//     if (!saved) return null;
//     const parsed = JSON.parse(saved);
//     return parsed && typeof parsed === "object" ? parsed : null;
//   } catch (e) {
//     localStorage.removeItem("transport_app_user");
//     return null;
//   }
// }

// export default function App() {
//   const [user, setUser] = useState(getSavedUser);
//   const [selectedRole, setSelectedRole] = useState(null); // null | "driver" | "owner"
//   const [isOnline, setIsOnline] = useState(navigator.onLine);

//   useEffect(() => {
//     const handleOnline = () => setIsOnline(true);
//     const handleOffline = () => setIsOnline(false);

//     window.addEventListener("online", handleOnline);
//     window.addEventListener("offline", handleOffline);
//     return () => {
//       window.removeEventListener("online", handleOnline);
//       window.removeEventListener("offline", handleOffline);
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await signOut(auth);
//     } catch (e) {
//       console.error(e);
//     }
//     localStorage.removeItem("transport_app_user");
//     setUser(null);
//     setSelectedRole(null);
//   };

//   // 1. User is not logged in yet
//   if (!user) {
//     if (selectedRole === "owner") {
//       return (
//         <div className="relative">
//           <button
//             type="button"
//             onClick={() => setSelectedRole(null)}
//             className="fixed top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium px-3.5 py-2 rounded-xl cursor-pointer"
//           >
//             <ArrowLeft className="w-3.5 h-3.5" />
//             Switch Role
//           </button>
//           <OwnerLogin onLoginSuccess={(userData) => setUser(userData)} />
//         </div>
//       );
//     }

//     if (selectedRole === "driver") {
//       return (
//         <DriverLogin
//           onLoginSuccess={(userData) => setUser(userData)}
//           onBack={() => setSelectedRole(null)}
//         />
//       );
//     }

//     return <RoleSelect onSelectRole={(role) => setSelectedRole(role)} />;
//   }

//   // 2. Owner is logged in (OwnerLanding handles ट्रिप नोंदणी & ड्रायव्हर नोंदी)
//   if (user.role === "owner") {
//     return (
//       <OwnerLanding
//         user={user}
//         isOnline={isOnline}
//         onLogout={handleLogout}
//       />
//     );
//   }

//   // 3. Driver is logged in -> Marathi Driver Landing Page
//   if (user.role === "driver") {
//     return (
//       <DriverLanding
//         user={user}
//         isOnline={isOnline}
//         onLogout={handleLogout}
//       />
//     );
//   }

//   return null;
// }

import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import RoleSelect from "./pages/RoleSelect";
import OwnerLogin from "./pages/OwnerLogin";
import OwnerLanding from "./pages/OwnerLanding";
import DriverLogin from "./pages/DriverLogin";
import DriverLanding from "./pages/DriverLanding";
import { ArrowLeft } from "lucide-react";

function getSavedUser() {
  try {
    const saved = localStorage.getItem("transport_app_user");
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (e) {
    localStorage.removeItem("transport_app_user");
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [selectedRole, setSelectedRole] = useState(null); // null | "driver" | "owner"
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem("transport_app_user");
    setUser(null);
    setSelectedRole(null);
  };

  // 1. User is not logged in yet
  if (!user) {
    if (selectedRole === "owner") {
      return (
        <div className="relative">
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            className="fixed top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium px-3.5 py-2 rounded-xl cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Switch Role
          </button>
          <OwnerLogin onLoginSuccess={(userData) => setUser(userData)} />
        </div>
      );
    }

    if (selectedRole === "driver") {
      return (
        <DriverLogin
          onLoginSuccess={(userData) => setUser(userData)}
          onBack={() => setSelectedRole(null)}
        />
      );
    }

    return <RoleSelect onSelectRole={(role) => setSelectedRole(role)} />;
  }

  // 2. Owner is logged in
  if (user.role === "owner") {
    return (
      <OwnerLanding
        user={user}
        isOnline={isOnline}
        onLogout={handleLogout}
      />
    );
  }

  // 3. Driver is logged in
  if (user.role === "driver") {
    return (
      <DriverLanding
        user={user}
        isOnline={isOnline}
        onLogout={handleLogout}
      />
    );
  }

  return null;
}