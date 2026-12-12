

// import { useState } from "react";
// import {
//   ShieldCheck,
//   LogOut,
//   Wifi,
//   WifiOff,
//   PlusCircle,
//   Route,
//   Truck,
//   Fuel,
//   BarChart3,
//   ChevronRight,
// } from "lucide-react";
// import OwnerDrivers from "./OwnerDrivers";
// import OwnerTripEntry from "./OwnerTripEntry";
// import AllTrips from "./AllTrips";
// import OwnerExpenses from "./OwnerExpenses";
// import OwnerReport from "./OwnerReport";

// export default function OwnerLanding({ user, isOnline, onLogout }) {
//   const [selectedFeature, setSelectedFeature] = useState(null);

//   const featureCards = [
//     {
//       id: "trip-entry",
//       title: "ट्रिप नोंदणी",
//       subtitle: "नवीन ट्रिपची माहिती येथे नोंदवा",
//       icon: PlusCircle,
//       iconBg: "bg-emerald-500/15 border-emerald-500/30",
//       iconColor: "text-emerald-400",
//       cardBorder: "hover:border-emerald-500/50",
//     },
//     {
//       id: "all-trips",
//       title: "सर्व ट्रिप्स",
//       subtitle: "ग्राहकांनुसार जमा, बाकी आणि सर्व ट्रिप नोंदी पहा",
//       icon: Route,
//       iconBg: "bg-sky-500/15 border-sky-500/30",
//       iconColor: "text-sky-400",
//       cardBorder: "hover:border-sky-500/50",
//     },
//     {
//       id: "drivers",
//       title: "ड्रायव्हर नोंदी",
//       subtitle: "ड्रायव्हरनुसार दैनंदिन ट्रिप व खर्चाचा तपशील पहा",
//       icon: Truck,
//       iconBg: "bg-indigo-500/15 border-indigo-500/30",
//       iconColor: "text-indigo-400",
//       cardBorder: "hover:border-indigo-500/50",
//     },
//     {
//       id: "expenses",
//       title: "खर्च तपशील",
//       subtitle: "डिझेल, टोल, दुरुस्ती आणि मालक व ड्रायव्हर खर्च पहा",
//       icon: Fuel,
//       iconBg: "bg-amber-500/15 border-amber-500/30",
//       iconColor: "text-amber-400",
//       cardBorder: "hover:border-amber-500/50",
//     },
//     {
//       id: "report",
//       title: "अहवाल",
//       subtitle: "एकूण जमा, बाकी, खर्च आणि संपूर्ण हिशोब पहा",
//       icon: BarChart3,
//       iconBg: "bg-rose-500/15 border-rose-500/30",
//       iconColor: "text-rose-400",
//       cardBorder: "hover:border-rose-500/50",
//       fullWidth: true,
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6">
//       <div className="max-w-3xl mx-auto">
//         {/* Top Owner Header Bar */}
//         <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
//           <div className="flex items-center gap-3">
//             <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
//               <ShieldCheck className="w-6 h-6 text-amber-400" />
//             </div>
//             <div>
//               <h1 className="font-bold text-base sm:text-lg leading-tight">
//                 {user.name}
//               </h1>
//               <p className="text-xs text-slate-400 mt-0.5">
//                 मालक • {user.mobile}
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-2.5">
//             {/* Network Status Badge */}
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

//             {/* Logout Button */}
//             <button
//               type="button"
//               onClick={onLogout}
//               className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
//             >
//               <LogOut className="w-4 h-4" />
//               <span>बाहेर पडा</span>
//             </button>
//           </div>
//         </header>

//         {/* Main Content Area */}
//         {!selectedFeature ? (
//           <main className="mt-6">
//             <div className="mb-4 px-1">
//               <h2 className="text-lg sm:text-xl font-bold text-white">
//                 मुख्य डॅशबोर्ड
//               </h2>
//               <p className="text-sm text-slate-400 mt-0.5">
//                 माहिती पाहण्यासाठी किंवा नोंद करण्यासाठी खालील कार्डवर क्लिक करा
//               </p>
//             </div>

//             {/* 5 Large Pure Marathi Cards */}
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               {featureCards.map((card) => {
//                 const IconComponent = card.icon;
//                 return (
//                   <button
//                     key={card.id}
//                     type="button"
//                     onClick={() => setSelectedFeature(card)}
//                     className={`w-full text-left bg-slate-900 border border-slate-800 ${
//                       card.cardBorder
//                     } ${
//                       card.fullWidth ? "sm:col-span-2" : ""
//                     } rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 transition active:scale-[0.99] cursor-pointer shadow-lg`}
//                   >
//                     <div className="flex items-center gap-4">
//                       <div
//                         className={`w-14 h-14 rounded-2xl border ${card.iconBg} flex items-center justify-center shrink-0`}
//                       >
//                         <IconComponent className={`w-7 h-7 ${card.iconColor}`} />
//                       </div>
//                       <div>
//                         <h3 className="text-lg font-bold text-white">
//                           {card.title}
//                         </h3>
//                         <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
//                           {card.subtitle}
//                         </p>
//                       </div>
//                     </div>

//                     <ChevronRight className="w-6 h-6 text-slate-500 shrink-0" />
//                   </button>
//                 );
//               })}
//             </div>
//           </main>
//         ) : selectedFeature.id === "trip-entry" ? (
//           <OwnerTripEntry
//             user={user}
//             onBack={() => setSelectedFeature(null)}
//           />
//         ) : selectedFeature.id === "all-trips" ? (
//           <AllTrips
//             user={user}
//             onBack={() => setSelectedFeature(null)}
//           />
//         ) : selectedFeature.id === "drivers" ? (
//           <OwnerDrivers onBack={() => setSelectedFeature(null)} />
//         ) : selectedFeature.id === "expenses" ? (
//           <OwnerExpenses
//             user={user}
//             onBack={() => setSelectedFeature(null)}
//           />
//         ) : selectedFeature.id === "report" ? (
//           <OwnerReport onBack={() => setSelectedFeature(null)} />
//         ) : null}
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  LogOut,
  Wifi,
  WifiOff,
  PlusCircle,
  Route,
  Truck,
  Fuel,
  BarChart3,
  ChevronRight,
  PlayCircle,
  Video,
  X,
} from "lucide-react";
import OwnerDrivers from "./OwnerDrivers";
import OwnerTripEntry from "./OwnerTripEntry";
import AllTrips from "./AllTrips";
import OwnerExpenses from "./OwnerExpenses";
import OwnerReport from "./OwnerReport";

// Yahan apne Owner Guidance Video ka YouTube ya MP4 link paste karein:
const OWNER_GUIDE_VIDEO_URL = "https://www.youtube.com/watch?v=YOUR_OWNER_VIDEO_ID";

function getPlayableVideoInfo(url) {
  if (!url) return { type: "none", src: "" };
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      type: "youtube",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }
  return { type: "direct", src: url };
}

export default function OwnerLanding({ user, isOnline, onLogout }) {
  const [selectedFeature, setSelectedFeature] = useState(null);

  // Guidance popup after login + video player modal
  const [showGuidePrompt, setShowGuidePrompt] = useState(() => {
    return !sessionStorage.getItem("owner_guide_prompt_shown");
  });
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Handle Mobile Hardware / Gesture Back Button cleanly
  useEffect(() => {
    const handlePopState = () => {
      setShowVideoModal((prevVideo) => {
        if (prevVideo) return false;

        setShowGuidePrompt((prevPrompt) => {
          if (prevPrompt) {
            sessionStorage.setItem("owner_guide_prompt_shown", "true");
            return false;
          }
          setSelectedFeature(null);
          return false;
        });

        return false;
      });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openFeature = (card) => {
    window.history.pushState({ ownerFeature: card.id }, "");
    setSelectedFeature(card);
  };

  const handleBackToDashboard = () => {
    if (window.history.state?.ownerFeature) {
      window.history.back();
    } else {
      setSelectedFeature(null);
    }
  };

  const openVideoModal = () => {
    window.history.pushState({ ownerModal: "video" }, "");
    setShowVideoModal(true);
  };

  const closeVideoModal = () => {
    if (window.history.state?.ownerModal === "video") {
      window.history.back();
    } else {
      setShowVideoModal(false);
    }
  };

  const handleOpenGuideVideo = () => {
    sessionStorage.setItem("owner_guide_prompt_shown", "true");
    setShowGuidePrompt(false);
    openVideoModal();
  };

  const handleDismissGuidePrompt = () => {
    sessionStorage.setItem("owner_guide_prompt_shown", "true");
    setShowGuidePrompt(false);
  };

  const featureCards = [
    {
      id: "trip-entry",
      title: "ट्रिप नोंदणी",
      subtitle: "नवीन ट्रिपची माहिती येथे नोंदवा",
      icon: PlusCircle,
      iconBg: "bg-emerald-500/15 border-emerald-500/30",
      iconColor: "text-emerald-400",
      cardBorder: "hover:border-emerald-500/50",
    },
    {
      id: "all-trips",
      title: "सर्व ट्रिप्स",
      subtitle: "ग्राहकांनुसार जमा, बाकी आणि सर्व ट्रिप नोंदी पहा",
      icon: Route,
      iconBg: "bg-sky-500/15 border-sky-500/30",
      iconColor: "text-sky-400",
      cardBorder: "hover:border-sky-500/50",
    },
    {
      id: "drivers",
      title: "ड्रायव्हर नोंदी",
      subtitle: "ड्रायव्हरनुसार दैनंदिन ट्रिप व खर्चाचा तपशील पहा",
      icon: Truck,
      iconBg: "bg-indigo-500/15 border-indigo-500/30",
      iconColor: "text-indigo-400",
      cardBorder: "hover:border-indigo-500/50",
    },
    {
      id: "expenses",
      title: "खर्च तपशील",
      subtitle: "डिझेल, टोल, दुरुस्ती आणि मालक व ड्रायव्हर खर्च पहा",
      icon: Fuel,
      iconBg: "bg-amber-500/15 border-amber-500/30",
      iconColor: "text-amber-400",
      cardBorder: "hover:border-amber-500/50",
    },
    {
      id: "report",
      title: "अहवाल",
      subtitle: "एकूण जमा, बाकी, खर्च आणि संपूर्ण हिशोब पहा",
      icon: BarChart3,
      iconBg: "bg-rose-500/15 border-rose-500/30",
      iconColor: "text-rose-400",
      cardBorder: "hover:border-rose-500/50",
      fullWidth: true,
    },
  ];

  const videoInfo = getPlayableVideoInfo(OWNER_GUIDE_VIDEO_URL);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        {/* Top Owner Header Bar */}
        <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                {user.name}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                मालक • {user.mobile}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Network Status Badge */}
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

            {/* Logout Button */}
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>बाहेर पडा</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        {!selectedFeature ? (
          <main className="mt-6">
            <div className="mb-4 px-1">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                मुख्य डॅशबोर्ड
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">
                माहिती पाहण्यासाठी किंवा नोंद करण्यासाठी खालील कार्डवर क्लिक करा
              </p>
            </div>

            {/* 5 Large Pure Marathi Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {featureCards.map((card) => {
                const IconComponent = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openFeature(card)}
                    className={`w-full text-left bg-slate-900 border border-slate-800 ${
                      card.cardBorder
                    } ${
                      card.fullWidth ? "sm:col-span-2" : ""
                    } rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 transition active:scale-[0.99] cursor-pointer shadow-lg`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-2xl border ${card.iconBg} flex items-center justify-center shrink-0`}
                      >
                        <IconComponent className={`w-7 h-7 ${card.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-slate-500 shrink-0" />
                  </button>
                );
              })}
            </div>

            {/* Compact Guidance Video Button Below Dashboard Cards */}
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={openVideoModal}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/30 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shadow-md"
              >
                <PlayCircle className="w-4 h-4 text-amber-400" />
                <span>मार्गदर्शन व्हिडिओ (Guidance)</span>
              </button>
            </div>
          </main>
        ) : selectedFeature.id === "trip-entry" ? (
          <OwnerTripEntry user={user} onBack={handleBackToDashboard} />
        ) : selectedFeature.id === "all-trips" ? (
          <AllTrips user={user} onBack={handleBackToDashboard} />
        ) : selectedFeature.id === "drivers" ? (
          <OwnerDrivers onBack={handleBackToDashboard} />
        ) : selectedFeature.id === "expenses" ? (
          <OwnerExpenses user={user} onBack={handleBackToDashboard} />
        ) : selectedFeature.id === "report" ? (
          <OwnerReport onBack={handleBackToDashboard} />
        ) : null}
      </div>

      {/* =================================================================== */}
      {/* POST-LOGIN GUIDANCE POPUP PROMPT                                    */}
      {/* =================================================================== */}
      {showGuidePrompt && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
              <Video className="w-7 h-7 text-amber-400" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-white">
                डॅशबोर्ड कसा वापरावा?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                ट्रिप्स, खर्च, ड्रायव्हर पेमेंट आणि अहवाल पाहण्यासाठी मार्गदर्शन
                व्हिडिओ पहायचा आहे का?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleDismissGuidePrompt}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition cursor-pointer"
              >
                नंतर पाहू
              </button>

              <button
                type="button"
                onClick={handleOpenGuideVideo}
                className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                <span>व्हिडिओ पहा</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULLSCREEN GUIDANCE VIDEO PLAYER MODAL                              */}
      {/* =================================================================== */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-4 py-3.5 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm sm:text-base font-bold text-white">
                  मालक डॅशबोर्ड मार्गदर्शन व्हिडिओ
                </h3>
              </div>
              <button
                type="button"
                onClick={closeVideoModal}
                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black aspect-video w-full">
              {videoInfo.type === "youtube" ? (
                <iframe
                  src={videoInfo.src}
                  title="Owner Guidance Video"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={videoInfo.src}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}