/* SAT tutoring price: the sessions a student needs and what to quote. Same math as the SAT & ACT Test Prep Score
   Tracker Kit for Tutors (Start Here settings, Student Goals columns Q-AA):
   points to gain = MAX(0, goal - latest practice score); sessions = ROUNDUP(points / 10 x your planning number) for
   the SAT, ROUNDUP(points x your planning number) for the ACT; one session = ROUND(rate x minutes / 60, 2);
   quote = ROUND(sessions x session price, 2); pay-in-full = ROUND(quote x (1 - discount), 2);
   most sessions in one week = ROUNDUP(sessions / weeks left); it fits when sessions <= weekly limit x weeks.
   The planning number is the tutor's own (from their own students' records), never a promised gain. */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function r6(x) { return Math.round(Number((x * 1e6).toPrecision(12))) / 1e6; }
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["sat-tutoring-price-calculator"] = {
    fields: [
      { name: "test", label: "Test", choices: ["SAT", "ACT"] },
      { name: "current", label: "Latest practice score", min: 0, max: 1600, integer: true },
      { name: "goal", label: "Goal score", min: 0, max: 1600, integer: true },
      { name: "weeks", label: "Weeks until the test", min: 0, max: 104, integer: true },
      { name: "rate", label: "Hourly rate", min: 5, max: 1000 },
      { name: "minutes", label: "Session length", min: 15, max: 240, integer: true },
      { name: "pu", label: "Your planning number", min: 0.1, max: 20 },
      { name: "maxwk", label: "Most sessions a week", min: 1, max: 14, integer: true },
      { name: "disc", label: "Pay-in-full discount", min: 0, allowZero: true, max: 50 }
    ],
    compute: function (v) {
      var sat = v.test === "SAT";
      if (sat) {
        if (v.current < 400 || v.goal < 400 || v.current % 10 || v.goal % 10)
          return { error: "SAT scores run 400 to 1600 in steps of 10. Check both scores." };
      } else if (v.current > 36 || v.goal > 36) {
        return { error: "ACT scores are whole numbers from 1 to 36. Check both scores." };
      }
      var pts = Math.max(0, v.goal - v.current);
      if (pts === 0) return { error: "The latest practice score already meets the goal, so there is nothing to quote." };
      var units = sat ? pts / 10 : pts;
      var sessions = Math.ceil(r6(units * v.pu));
      var sp = r2(v.rate * v.minutes / 60);
      var quote = r2(sessions * sp);
      var pkg = r2(quote * (1 - v.disc / 100));
      var perweek = Math.ceil(sessions / v.weeks);
      var fits = sessions <= v.maxwk * v.weeks;
      var fit = (fits ? "Fits your limit of " : "Over your limit of ") + v.maxwk + " a week";
      var hours = sessions * v.minutes / 60;
      var flags = [];
      if (fits) flags.push({ level: "good", text: "About " + perweek + (perweek === 1 ? " session" : " sessions") + " a week gets there by test day, inside your limit of " + v.maxwk + "." });
      else flags.push({ level: "warn", text: "This needs about " + perweek + " sessions a week, more than your limit of " + v.maxwk + ". Talk about a later test date or a smaller goal for this one." });
      if (v.disc > 0) flags.push({ level: "warn", text: "Paid in full, you take " + m2(quote - pkg) + " less, about " + m2((quote - pkg) / hours) + " less per hour." });
      return {
        out: { pts: pts, sessions: sessions, session_price: sp, quote: quote, pkg: pkg, perweek: perweek, fit: fit,
               hours: hours, week_cost: r2(perweek * sp) },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
