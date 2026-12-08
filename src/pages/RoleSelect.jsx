import { Truck, ShieldCheck, ChevronRight } from "lucide-react";

export default function RoleSelect({ onSelectRole }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* App Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Fleet & Tanker Logbook
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Tap your role below to continue
          </p>
        </div>

        {/* Two Large Role Selection Cards */}
        <div className="space-y-4">
          {/* Card 1: Driver Login */}
          <button
            type="button"
            onClick={() => onSelectRole("driver")}
            className="w-full text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/60 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 transition active:scale-[0.99] cursor-pointer shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Truck className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Driver Login</h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
                  Sign in with mobile OTP to log trips, diesel & expenses
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-500 shrink-0" />
          </button>

          {/* Card 2: Owner Portal */}
          <button
            type="button"
            onClick={() => onSelectRole("owner")}
            className="w-full text-left bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 transition active:scale-[0.99] cursor-pointer shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-7 h-7 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Owner Portal</h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
                  Sign in with password to view drivers, locations & records
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-500 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}