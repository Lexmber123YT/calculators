/* CACFP reimbursement estimate for a family child care home. Same math as the Home Daycare Enrollment, Attendance &
   Food Program Kit (Food Program tab): counted meals x the rate for each, against the month's real food bill.
   The kit counts meals per child from the attendance grid and can mix Tier I and Tier II children; this page takes
   the month's counted totals at one tier. Rates are typed, not fixed: the defaults are the USDA day care home rates
   for July 1, 2026 - June 30, 2027 (Federal Register, July 27, 2026, FR Doc. 2026-15071). */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function m2(x) { return "$" + r2(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct0(x) { return Math.round(Number((x * 100).toPrecision(12))) + "%"; }
  // USDA day care home rates, July 2026 - June 2027: breakfast, lunch or supper, snack
  var USDA = [
    ["Tier I, contiguous US", 1.74, 3.31, 0.98], ["Tier II, contiguous US", 0.62, 1.99, 0.27],
    ["Tier I, Alaska", 2.79, 5.36, 1.59], ["Tier II, Alaska", 0.98, 3.23, 0.44],
    ["Tier I, Hawaii, Guam, Puerto Rico and the Virgin Islands", 2.25, 4.30, 1.28],
    ["Tier II, Hawaii, Guam, Puerto Rico and the Virgin Islands", 0.79, 2.59, 0.35]
  ];

  (root.CDT_CALCS = root.CDT_CALCS || {})["cacfp-reimbursement-calculator"] = {
    fields: [
      { name: "breakfasts", label: "Breakfasts", min: 0, allowZero: true, max: 5000, integer: true },
      { name: "lunches", label: "Lunches and suppers", min: 0, allowZero: true, max: 5000, integer: true },
      { name: "snacks", label: "Snacks", min: 0, allowZero: true, max: 5000, integer: true },
      { name: "rate_b", label: "Breakfast rate", min: 0, allowZero: true, max: 20 },
      { name: "rate_l", label: "Lunch or supper rate", min: 0, allowZero: true, max: 20 },
      { name: "rate_s", label: "Snack rate", min: 0, allowZero: true, max: 20 },
      { name: "food", label: "Food bought this month", min: 0, max: 100000 },
      { name: "days", label: "Child-days", min: 0, max: 3000, integer: true }
    ],
    compute: function (v) {
      if (v.breakfasts + v.lunches + v.snacks === 0) return { error: "Type how many breakfasts, lunches or snacks you served and counted this month." };
      if (v.rate_b + v.rate_l + v.rate_s === 0) return { error: "Type your sponsor's rate for at least one meal." };
      var est = v.breakfasts * v.rate_b + v.lunches * v.rate_l + v.snacks * v.rate_s;
      var gap = est - v.food;
      var share = Math.min(1, est / v.food);
      var pocket = Math.max(0, v.food - est), beyond = Math.max(0, est - v.food);
      var summary = (gap >= 0
        ? "The program should cover all of this month's food bill, with " + m2(beyond) + " to spare."
        : "The program should cover about " + pct0(share) + " of this month's food bill. About " + m2(pocket) + " comes out of your pocket.")
        + " This is an estimate: your sponsor's claim is what counts.";
      var flags = [], i, match = "";
      for (i = 0; i < USDA.length; i++)
        if (v.rate_b === USDA[i][1] && v.rate_l === USDA[i][2] && v.rate_s === USDA[i][3]) match = USDA[i][0];
      if (match) flags.push({ level: "good", text: "These are the USDA rates for " + match + ", July 2026 to June 2027. Check your sponsor's sheet before you count on them." });
      else flags.push({ level: "warn", text: "These rates don't match a USDA 2026-27 set. Fine if they are your sponsor's numbers; otherwise check them." });
      if (v.breakfasts + v.lunches > 2 * v.days)
        flags.push({ level: "warn", text: "That is more than 2 meals a child-day. Most sponsors pay for at most 2 meals and 1 snack (or 1 meal and 2 snacks) per child per day, so the claim may be lower." });
      else if (v.breakfasts + v.lunches + v.snacks > 3 * v.days)
        flags.push({ level: "warn", text: "That is more than 3 meals and snacks a child-day. Most sponsors pay for 3 a day at most, so the claim may be lower." });
      if (gap < 0) flags.push({ level: "warn", text: "Groceries cost " + m2(v.food / v.days) + " a child-day; the estimate pays " + m2(est / v.days) + "." });
      else flags.push({ level: "good", text: "The estimate covers the groceries: " + m2(est / v.days) + " a child-day against " + m2(v.food / v.days) + "." });
      return {
        out: { est: est, cost_day: v.food / v.days, reimb_day: est / v.days, gap: gap, covered: Math.min(v.food, est),
               pocket: pocket, beyond: beyond, share: share, summary: summary },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
