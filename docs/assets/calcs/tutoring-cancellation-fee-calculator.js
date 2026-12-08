/* Tutoring cancellation fee: what a month of late cancels and no-shows costs, and the fee your policy gives.
   Same math as the Tutor Cancellation & Makeup Lesson Kit (Your Policy fee rules, Lesson Log columns L, O, P, U, V,
   Missed-Lesson Costs by-family columns F-K):
   lesson price = rate x hours; a late cancel and a no-show each cost the full lesson price, half of it, a flat fee or
   no fee; hours lost and value lost count every late cancel and no-show; fees unpaid = MAX(0, fee - collected) per
   lesson; lost after fees = value of the lost hours - fees collected.
   Held at the kit's defaults: 24 hours' notice (anything less is a late cancel), a late cancel earns no makeup,
   no-shows never earn a makeup. The "share of fees paid" is applied per missed lesson and rounded to the cent. */
(function (root) {
  "use strict";
  var FULL = "Full lesson price", HALF = "Half the lesson price", FLAT = "Flat fee", NONE = "No fee";
  var TYPES = [FULL, HALF, FLAT, NONE];
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fee(type, flat, lesson) {
    if (type === FULL) return lesson;
    if (type === HALF) return lesson / 2;
    if (type === FLAT) return flat;
    return 0;
  }

  (root.CDT_CALCS = root.CDT_CALCS || {})["tutoring-cancellation-fee-calculator"] = {
    fields: [
      { name: "rate", label: "Rate per hour", min: 0, max: 1000 },
      { name: "hours", label: "Lesson length", min: 0, max: 8 },
      { name: "late", label: "Late cancels a month", min: 0, allowZero: true, max: 100, integer: true },
      { name: "noshows", label: "No-shows a month", min: 0, allowZero: true, max: 100, integer: true },
      { name: "latetype", label: "What a late cancel costs", choices: TYPES },
      { name: "lateflat", label: "Flat late-cancel fee", min: 0, allowZero: true, max: 1000, optional: true },
      { name: "nstype", label: "What a no-show costs", choices: TYPES },
      { name: "nsflat", label: "Flat no-show fee", min: 0, allowZero: true, max: 1000, optional: true },
      { name: "paid", label: "Share of fees families pay", min: 0, allowZero: true, max: 100 }
    ],
    compute: function (v) {
      var missed = v.late + v.noshows;
      if (missed === 0) return { error: "Enter at least one late cancel or no-show a month." };
      if (v.latetype === FLAT && !(v.lateflat > 0)) return { error: "You picked a flat late-cancel fee: type the fee in dollars." };
      if (v.nstype === FLAT && !(v.nsflat > 0)) return { error: "You picked a flat no-show fee: type the fee in dollars." };
      var lesson = v.rate * v.hours;
      var lateFee = fee(v.latetype, v.lateflat, lesson), nsFee = fee(v.nstype, v.nsflat, lesson);
      var lateGot = r2(lateFee * v.paid / 100), nsGot = r2(nsFee * v.paid / 100);
      var hoursLost = missed * v.hours;
      var value = missed * lesson;
      var owed = v.late * lateFee + v.noshows * nsFee;
      var collected = v.late * lateGot + v.noshows * nsGot;
      var unpaid = v.late * (lateFee > 0 ? Math.max(0, lateFee - lateGot) : 0) +
                   v.noshows * (nsFee > 0 ? Math.max(0, nsFee - nsGot) : 0);
      var lost = value - collected;
      var flags = [];
      if (v.hours > 4) flags.push({ level: "warn", text: "Lesson length is in hours. 45 minutes is 0.75." });
      if (v.latetype === FLAT && v.lateflat > lesson) flags.push({ level: "warn", text: "Your flat late-cancel fee is more than the lesson itself (" + m2(lesson) + "). Families may push back." });
      if (v.nstype === FLAT && v.nsflat > lesson) flags.push({ level: "warn", text: "Your flat no-show fee is more than the lesson itself (" + m2(lesson) + ")." });
      if (owed === 0) flags.push({ level: "warn", text: "Your policy charges nothing for these, so every missed lesson is a full loss of " + m2(lesson) + "." });
      else if (unpaid > 0) flags.push({ level: "warn", text: m2(unpaid) + " of the fees your policy gives go unpaid each month at this rate. Some tutors take a card at booking or move repeat cases to prepay." });
      if (lost <= 0) flags.push({ level: "good", text: "The fees you collect cover the lessons you lost this month." });
      return {
        out: { lesson: lesson, late_fee: lateFee, ns_fee: nsFee, hours_lost: hoursLost, value: value, owed: owed,
               collected: collected, unpaid: unpaid, lost: lost, lost_year: lost * 12, per_missed: lost / missed },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
