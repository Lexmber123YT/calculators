/* Reading tutor rate: turn an hourly rate into a session price and a package quote. Same math as the Reading Tutor
   Kit's Package Quote tab (Start Here rate, session length and pay-in-full discount; Package Quote J7-J11 and the
   4/8/12-week option rows): one session = ROUND(rate x minutes / 60, 2); sessions = sessions a week x weeks;
   plan price = ROUND(sessions x session price, 2); pay-in-full = ROUND(plan price x (1 - discount), 2);
   each week = ROUND(sessions a week x session price, 2). */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["reading-tutor-rate-calculator"] = {
    fields: [
      { name: "rate", label: "Hourly rate", min: 5, max: 1000 },
      { name: "minutes", label: "Session length", min: 15, max: 240, integer: true },
      { name: "spw", label: "Sessions a week", min: 1, max: 7, integer: true },
      { name: "weeks", label: "Weeks in the plan", min: 1, max: 52, integer: true },
      { name: "disc", label: "Pay-in-full discount", min: 0, allowZero: true, max: 50 }
    ],
    compute: function (v) {
      var sp = r2(v.rate * v.minutes / 60);
      var sessions = v.spw * v.weeks;
      var total = r2(sessions * sp);
      var d = 1 - v.disc / 100;
      var pkg = r2(total * d);
      var opt = function (w) { return r2(v.spw * w * sp); };
      var flags = [];
      if (v.minutes < 30) flags.push({ level: "warn", text: "Very short sessions: check the drive or setup time each one still takes." });
      if (v.disc > 0) flags.push({ level: "warn", text: "Paid in full, the family saves " + m2(total - pkg) + ". You are working for about " + m2(v.rate * d) + " an hour on this plan." });
      flags.push({ level: "good", text: "Quote it as " + m2(r2(v.spw * sp)) + " a week, or " + m2(total) + " for the whole plan." });
      return {
        out: { session_price: sp, sessions: sessions, total: total, pkg: pkg, saving: r2(total - pkg), week: r2(v.spw * sp),
               rate_after: v.rate * d, p4: opt(4), p8: opt(8), p12: opt(12),
               f4: r2(opt(4) * d), f8: r2(opt(8) * d), f12: r2(opt(12) * d) },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
