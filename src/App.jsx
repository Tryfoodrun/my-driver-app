import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Power,
  MapPin,
  Navigation,
  CheckCircle2,
  Wallet,
  Clock,
  Package,
  ChevronRight,
  X,
  Check,
  Home,
  History,
  Radar,
  Car,
  ArrowRight,
} from "lucide-react";

const VENUES = [
  { name: "Marisol Trattoria", venueDistance: 1.2 },
  { name: "Kim's Kitchen", venueDistance: 0.6 },
  { name: "Bay Leaf Thai", venueDistance: 2.1 },
  { name: "Ferro Pizza Co.", venueDistance: 0.9 },
];

const OFFER_WINDOW = 13; // seconds

const STEPS = [
  { key: "to_venue", label: "Head to venue", cta: "Arrived at venue", icon: Navigation },
  { key: "at_venue", label: "At venue", cta: "Confirm pickup", icon: Package },
  { key: "to_customer", label: "Head to customer", cta: "Arrived at customer", icon: Navigation },
  { key: "at_customer", label: "At customer", cta: "Mark delivered", icon: CheckCircle2 },
];

function makeOffer(id) {
  const v = VENUES[Math.floor(Math.random() * VENUES.length)];
  const customerDistance = +(0.8 + Math.random() * 3.2).toFixed(1);
  const total = +(v.venueDistance + customerDistance).toFixed(1);
  const payout = +(5.5 + total * 1.35 + Math.random() * 2).toFixed(2);
  return {
    id,
    venue: v.name,
    venueDistance: v.venueDistance,
    customerDistance,
    total,
    payout,
    customer: ["J. Alvarez", "R. Chen", "S. Osei", "T. Novak", "K. Bianchi"][Math.floor(Math.random() * 5)],
  };
}

export default function DriverApp() {
  const [online, setOnline] = useState(false);
  const [tab, setTab] = useState("home");
  const [offer, setOffer] = useState(null);
  const [countdown, setCountdown] = useState(OFFER_WINDOW);
  const [activeJob, setActiveJob] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [balance, setBalance] = useState(84.0);
  const [history, setHistory] = useState([
    { id: "0991", venue: "Bay Leaf Thai", payout: 11.2, time: "1:14 PM" },
    { id: "0990", venue: "Marisol Trattoria", payout: 8.75, time: "12:32 PM" },
  ]);
  const [toast, setToast] = useState(null);
  const offerTimer = useRef(null);
  const countdownInterval = useRef(null);
  const idCounter = useRef(1000);

  const clearOfferTimers = () => {
    if (offerTimer.current) clearTimeout(offerTimer.current);
    if (countdownInterval.current) clearInterval(countdownInterval.current);
  };

  // schedule a new offer while online, idle, no active job
  useEffect(() => {
    if (online && !offer && !activeJob) {
      const delay = 2200 + Math.random() * 2600;
      offerTimer.current = setTimeout(() => {
        idCounter.current += 1;
        setOffer(makeOffer(String(idCounter.current)));
        setCountdown(OFFER_WINDOW);
      }, delay);
    }
    return () => {
      if (offerTimer.current) clearTimeout(offerTimer.current);
    };
  }, [online, offer, activeJob]);

  // countdown for active offer
  useEffect(() => {
    if (!offer) return;
    countdownInterval.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(countdownInterval.current);
          setOffer(null);
          return OFFER_WINDOW;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(countdownInterval.current);
  }, [offer]);

  useEffect(() => clearOfferTimers, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const acceptOffer = () => {
    clearOfferTimers();
    setActiveJob(offer);
    setStepIdx(0);
    setOffer(null);
    setCountdown(OFFER_WINDOW);
  };

  const declineOffer = () => {
    clearOfferTimers();
    setOffer(null);
    setCountdown(OFFER_WINDOW);
  };

  const advanceStep = () => {
    if (stepIdx < STEPS.length - 1) {
      setStepIdx((i) => i + 1);
      return;
    }
    // delivered
    setBalance((b) => +(b + activeJob.payout).toFixed(2));
    setHistory((h) => [
      { id: activeJob.id, venue: activeJob.venue, payout: activeJob.payout, time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) },
      ...h,
    ]);
    showToast(`Delivered · +$${activeJob.payout.toFixed(2)}`);
    setActiveJob(null);
    setStepIdx(0);
  };

  const toggleOnline = () => {
    if (online) {
      clearOfferTimers();
      setOffer(null);
      setCountdown(OFFER_WINDOW);
    }
    setOnline((o) => !o);
  };

  const cashOut = () => {
    if (balance <= 0) return;
    showToast(`Cashed out $${balance.toFixed(2)}`);
    setBalance(0);
  };

  const ringPct = (countdown / OFFER_WINDOW) * 100;

  return (
    <div className="min-h-screen w-full bg-[#05060A] flex items-center justify-center p-4">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
        .font-display { font-family: 'Oswald', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        @keyframes slide-up { 0% { opacity: 0; transform: translateY(16px); } 100% { opacity: 1; transform: translateY(0); } }
        .slide-up { animation: slide-up 0.32s cubic-bezier(0.16,1,0.3,1); }
        @keyframes toast-in { 0% { opacity: 0; transform: translate(-50%, 10px); } 100% { opacity: 1; transform: translate(-50%, 0); } }
        .toast-in { animation: toast-in 0.25s ease-out; }
        @keyframes radar-ping {
          0% { box-shadow: 0 0 0 0 rgba(232,163,61,0.35); }
          100% { box-shadow: 0 0 0 22px rgba(232,163,61,0); }
        }
        .radar-ping { animation: radar-ping 1.8s ease-out infinite; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin-slow { animation: spin-slow 3s linear infinite; }
      `}</style>

      {/* phone frame */}
      <div className="relative w-[390px] h-[780px] rounded-[2.75rem] bg-[#0B0D11] border-[6px] border-[#1A1E25] shadow-2xl overflow-hidden flex flex-col">
        {/* status notch */}
        <div className="h-8 flex items-center justify-center shrink-0">
          <div className="w-24 h-4 rounded-full bg-[#000]" />
        </div>

        {/* header */}
        <div className="px-5 pt-1 pb-4 flex items-center justify-between shrink-0">
          <div>
            <div className="font-mono text-[9px] tracking-widest text-[#6B7480] uppercase">Direct Delivery</div>
            <div className="font-display text-lg text-[#F2F0EA] tracking-wide">Marcus T.</div>
          </div>
          <button
            onClick={toggleOnline}
            disabled={!!activeJob}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full font-display text-xs tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B0D11] ${
              online
                ? "bg-[#8FD14F] text-[#0B0D11] focus:ring-[#8FD14F]"
                : "bg-[#171B21] border border-[#262C36] text-[#6B7480] focus:ring-[#4A515C]"
            } ${activeJob ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <Power size={13} />
            {online ? "Online" : "Offline"}
          </button>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-5 pb-3">
          {tab === "home" && (
            <>
              {/* offline state */}
              {!online && !activeJob && (
                <div className="h-full flex flex-col items-center justify-center text-center pt-24">
                  <div className="w-16 h-16 rounded-2xl bg-[#171B21] border border-[#262C36] flex items-center justify-center mb-4">
                    <Power size={24} className="text-[#4A515C]" />
                  </div>
                  <div className="font-display text-base text-[#B8C0CC] mb-1">You're offline</div>
                  <div className="font-mono text-[11px] text-[#4A515C] max-w-[220px] leading-relaxed">
                    Go online to start receiving job offers near you.
                  </div>
                </div>
              )}

              {/* searching state */}
              {online && !offer && !activeJob && (
                <div className="h-full flex flex-col items-center justify-center text-center pt-24">
                  <div className="relative w-20 h-20 rounded-full bg-[#171B21] border border-[#262C36] flex items-center justify-center mb-5 radar-ping">
                    <Radar size={26} className="text-[#E8A33D]" />
                  </div>
                  <div className="font-display text-base text-[#F2F0EA] mb-1">Searching for jobs…</div>
                  <div className="font-mono text-[11px] text-[#4A515C]">You'll get an offer as soon as one's nearby</div>
                </div>
              )}

              {/* job offer */}
              {offer && (
                <div className="slide-up rounded-2xl bg-[#171B21] border border-[#2A2F38] p-5 mt-3">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[10px] tracking-widest text-[#E8A33D] uppercase">New job offer</span>
                    <div className="relative w-9 h-9">
                      <svg viewBox="0 0 36 36" className="w-9 h-9 -rotate-90">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#262C36" strokeWidth="3" />
                        <circle
                          cx="18" cy="18" r="15.5" fill="none" stroke="#E8A33D" strokeWidth="3"
                          strokeDasharray={2 * Math.PI * 15.5}
                          strokeDashoffset={2 * Math.PI * 15.5 * (1 - ringPct / 100)}
                          strokeLinecap="round"
                          style={{ transition: "stroke-dashoffset 1s linear" }}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-[#F2F0EA]">
                        {countdown}
                      </span>
                    </div>
                  </div>

                  <div className="font-display text-xl text-[#F2F0EA] mb-0.5">{offer.venue}</div>
                  <div className="font-mono text-[11px] text-[#6B7480] mb-4">Order for {offer.customer}</div>

                  <div className="rounded-xl bg-[#0D0F13] border border-[#1E232B] p-3.5 mb-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#B8C0CC]">
                      <MapPin size={12} className="text-[#5B9BD9]" />
                      <span>{offer.venueDistance} mi to venue</span>
                      <ArrowRight size={11} className="text-[#4A515C] mx-0.5" />
                      <MapPin size={12} className="text-[#8FD14F]" />
                      <span>{offer.customerDistance} mi to customer</span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-[#1E232B] flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#4A515C] uppercase tracking-widest">Total trip</span>
                      <span className="font-mono text-[11px] text-[#B8C0CC]">{offer.total} mi</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-[10px] text-[#6B7480] uppercase tracking-widest">You'll earn</span>
                    <span className="font-display text-2xl text-[#8FD14F]">${offer.payout.toFixed(2)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={declineOffer}
                      className="py-3 rounded-xl border border-[#2A2F38] text-[#6B7480] font-display text-sm tracking-wide flex items-center justify-center gap-1.5 hover:bg-[#1C2028] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4A515C]"
                    >
                      <X size={14} /> Decline
                    </button>
                    <button
                      onClick={acceptOffer}
                      className="py-3 rounded-xl bg-[#8FD14F] text-[#0B0D11] font-display text-sm tracking-wide flex items-center justify-center gap-1.5 hover:bg-[#7FBE43] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8FD14F] focus:ring-offset-2 focus:ring-offset-[#171B21]"
                    >
                      <Check size={14} /> Accept
                    </button>
                  </div>
                </div>
              )}

              {/* active job */}
              {activeJob && (
                <div className="slide-up mt-3">
                  <div className="rounded-2xl bg-[#171B21] border border-[#2A2F38] p-5 mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] tracking-widest text-[#5B9BD9] uppercase">Active job</span>
                      <span className="font-mono text-[10px] text-[#4A515C]">#{activeJob.id}</span>
                    </div>
                    <div className="font-display text-xl text-[#F2F0EA] mb-0.5">{activeJob.venue}</div>
                    <div className="font-mono text-[11px] text-[#6B7480]">Order for {activeJob.customer} · ${activeJob.payout.toFixed(2)}</div>
                  </div>

                  {/* step progress */}
                  <div className="flex items-center mb-5 px-1">
                    {STEPS.map((s, i) => (
                      <React.Fragment key={s.key}>
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            i < stepIdx ? "bg-[#8FD14F]" : i === stepIdx ? "bg-[#E8A33D]" : "bg-[#262C36]"
                          }`}
                        />
                        {i < STEPS.length - 1 && (
                          <div className={`flex-1 h-[2px] mx-1 ${i < stepIdx ? "bg-[#8FD14F]" : "bg-[#262C36]"}`} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-[#0D0F13] border border-[#1E232B] p-6 flex flex-col items-center text-center">
                    {(() => {
                      const StepIcon = STEPS[stepIdx].icon;
                      return <StepIcon size={30} className="text-[#E8A33D] mb-4" />;
                    })()}
                    <div className="font-display text-base text-[#F2F0EA] mb-1">{STEPS[stepIdx].label}</div>
                    <div className="font-mono text-[11px] text-[#4A515C] mb-6">
                      {stepIdx === 0 && `${activeJob.venueDistance} mi away`}
                      {stepIdx === 1 && "Confirm you have the order"}
                      {stepIdx === 2 && `${activeJob.customerDistance} mi to drop-off`}
                      {stepIdx === 3 && "Confirm the customer received it"}
                    </div>
                    <button
                      onClick={advanceStep}
                      className="w-full py-3 rounded-xl bg-[#E8A33D] text-[#0B0D11] font-display text-sm tracking-wide flex items-center justify-center gap-1.5 hover:bg-[#D6922E] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E8A33D] focus:ring-offset-2 focus:ring-offset-[#0D0F13]"
                    >
                      {STEPS[stepIdx].cta}
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === "earnings" && (
            <div className="slide-up pt-2">
              <div className="rounded-2xl bg-[#171B21] border border-[#262C36] p-5 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet size={13} className="text-[#6B7480]" />
                  <span className="font-mono text-[10px] tracking-widest text-[#6B7480] uppercase">Available balance</span>
                </div>
                <div className="font-display text-3xl text-[#F2F0EA] mb-4">${balance.toFixed(2)}</div>
                <button
                  onClick={cashOut}
                  disabled={balance <= 0}
                  className="w-full py-2.5 rounded-lg bg-[#8FD14F] text-[#0B0D11] font-display text-sm tracking-wide disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#7FBE43] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8FD14F] focus:ring-offset-2 focus:ring-offset-[#171B21]"
                >
                  Cash out instantly
                </button>
              </div>

              <div className="font-mono text-[10px] tracking-widest text-[#4A515C] uppercase mb-2 px-1">Today's jobs</div>
              <div className="space-y-2">
                {history.length === 0 && (
                  <div className="text-center py-10">
                    <span className="font-mono text-[11px] text-[#3A4048]">No jobs yet today</span>
                  </div>
                )}
                {history.map((h) => (
                  <div key={h.id} className="rounded-xl bg-[#171B21] border border-[#262C36] p-3.5 flex items-center justify-between">
                    <div>
                      <div className="font-display text-sm text-[#F2F0EA]">{h.venue}</div>
                      <div className="font-mono text-[10px] text-[#4A515C]">{h.time} · #{h.id}</div>
                    </div>
                    <span className="font-mono text-sm text-[#8FD14F]">+${h.payout.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "history" && (
            <div className="slide-up pt-2">
              <div className="font-mono text-[10px] tracking-widest text-[#4A515C] uppercase mb-2 px-1">
                All deliveries ({history.length})
              </div>
              <div className="space-y-2">
                {history.map((h) => (
                  <div key={h.id} className="rounded-xl bg-[#171B21] border border-[#262C36] p-3.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display text-sm text-[#F2F0EA]">{h.venue}</span>
                      <span className="font-mono text-[10px] text-[#4A515C]">#{h.id}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#6B7480]">{h.time}</span>
                      <span className="font-mono text-xs text-[#8FD14F]">+${h.payout.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* bottom nav */}
        <div className="shrink-0 border-t border-[#1E232B] bg-[#0B0D11] px-6 pt-2 pb-5 flex items-center justify-around">
          {[
            { key: "home", label: "Job", icon: Home },
            { key: "earnings", label: "Earnings", icon: Wallet },
            { key: "history", label: "History", icon: History },
          ].map((t) => {
            const TIcon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="flex flex-col items-center gap-1 focus:outline-none"
              >
                <TIcon size={18} className={active ? "text-[#E8A33D]" : "text-[#4A515C]"} />
                <span className={`font-mono text-[9px] tracking-wide ${active ? "text-[#E8A33D]" : "text-[#4A515C]"}`}>
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* toast */}
        {toast && (
          <div className="toast-in absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-full bg-[#1C2028] border border-[#2A2F38] font-mono text-[11px] text-[#F2F0EA] whitespace-nowrap shadow-xl">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
