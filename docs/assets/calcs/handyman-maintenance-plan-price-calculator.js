/* Handyman maintenance plan price per month. Same math as the Handyman Maintenance Plan & Repeat Client Kit
   (Plan Builder, one plan, with the work of a visit typed as one task):
   plan hours a year = visits x minutes per visit / 60; materials a year = visits x materials per visit;
   one-off price = hours x your hourly rate + materials x (1 + markup) + visits x trip charge;
   your cost = hours x what an hour costs you + materials + visits x drive cost;
   lowest price that keeps your margin = cost / (1 - margin);
   monthly price = the larger of (one-off price less the plan discount) and that floor, / 12, rounded up to $1.
   Held at the kit's defaults: 20% markup on materials, 8% off for paying the year up front. */
(function (root) {
  "use strict";
  var MARKUP = 0.2, PREPAY = 0.08;
  function m0(x) { return "$" + Math.round(x).toLocaleString("en-US"); }
  function roundHalfUp(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number(Math.abs(x).toPrecision(12))); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["handyman-maintenance-plan-price-calculator"] = {
    fields: [
      { name: "visits", label: "Visits a year", min: 1, max: 12, integer: true },
      { name: "minutes", label: "Minutes of work each visit", min: 0, max: 960 },
      { name: "mat", label: "Materials each visit", min: 0, allowZero: true, max: 10000 },
      { name: "rate", label: "Your hourly rate", min: 0, max: 1000 },
      { name: "hour_cost", label: "What an hour costs you", min: 0, max: 1000 },
      { name: "trip", label: "Trip charge on a one-off call", min: 0, allowZero: true, max: 1000 },
      { name: "drive", label: "Drive cost per visit", min: 0, allowZero: true, max: 1000 },
      { name: "discount", label: "Plan discount", min: 0, allowZero: true, max: 60 },
      { name: "margin", label: "Profit margin you want", min: 0, allowZero: true, max: 80 }
    ],
    compute: function (v) {
      var disc = v.discount / 100, mg = v.margin / 100;
      var hrs = (v.minutes * v.visits) / 60;
      var mat = v.mat * v.visits;
      var oneoff = hrs * v.rate + mat * (1 + MARKUP) + v.visits * v.trip;
      var cost = hrs * v.hour_cost + mat + v.visits * v.drive;
      var floor = cost / (1 - mg);
      var monthly = Math.ceil(Number((Math.max(oneoff * (1 - disc), floor) / 12).toPrecision(12)));
      var year = monthly * 12;
      var prepay = roundHalfUp(year * (1 - PREPAY));
      var saves = oneoff - year;
      var profit = year - cost;
      var margin = profit / year;
      var perHr = profit / hrs;
      var prepayProfit = prepay - cost;
      var verdict = profit < 0 ? "Loses money: raise the price"
        : saves < 0 ? "Costs more than one-off prices: members lose"
        : margin < mg ? "Profitable, under your margin" : "Good: keeps your margin";
      var flags = [];
      flags.push({ level: verdict.indexOf("Good") === 0 ? "good" : "warn", text: verdict + "." });
      if (floor / 12 > oneoff * (1 - disc) / 12 + 0.005)
        flags.push({ level: "warn", text: "Your margin sets this price, not the discount: at a straight " + v.discount + "% off, the plan would be " + m0(oneoff * (1 - disc) / 12) + " a month and miss your margin." });
      if (saves > 0)
        flags.push({ level: "good", text: "Say this when you offer it: a member saves about " + m0(saves) + " a year against one-off prices, and never pays a trip charge." });
      return {
        out: { monthly: monthly, year: year, prepay: prepay, oneoff: oneoff, saves: saves, cost: cost, floor: floor,
               profit: profit, margin: margin, per_hr: perHr, prepay_profit: prepayProfit, hrs: hrs, mat_year: mat,
               verdict: verdict },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
