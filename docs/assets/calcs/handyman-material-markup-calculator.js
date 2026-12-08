/* Handyman materials markup: what to bill for materials, markup next to margin, and what the job then pays.
   Same math as the Handyman Estimate & Invoice Kit (Job Board estimate columns, one job, one line):
   materials billed = what you paid x (1 + markup), to the cent; sales tax is on the materials line only;
   the trip charge is added once; if work + materials + trip is under your minimum, the difference is a top-up;
   you keep = total - tax - what you paid for materials; real pay per hour = you keep / (work hours + drive and
   supply-run hours), to the cent. Margin and "markup for that margin" are plain conversions shown beside it. */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function p1(x) { return (Math.round(x * 1000) / 10) + "%"; }

  (root.CDT_CALCS = root.CDT_CALCS || {})["handyman-material-markup-calculator"] = {
    fields: [
      { name: "mat", label: "Materials you paid", min: 0, allowZero: true, max: 100000 },
      { name: "markup", label: "Markup on materials", min: 0, allowZero: true, max: 100 },
      { name: "tax", label: "Sales tax on materials", min: 0, allowZero: true, max: 20 },
      { name: "work", label: "Work price", min: 0, allowZero: true, max: 100000 },
      { name: "hours", label: "Work hours", min: 0, max: 200 },
      { name: "drive", label: "Drive and supply-run minutes", min: 0, allowZero: true, max: 1440 },
      { name: "trip", label: "Trip charge", min: 0, allowZero: true, max: 500 },
      { name: "minimum", label: "Minimum job charge", min: 0, allowZero: true, max: 2000 }
    ],
    compute: function (v) {
      var mk = v.markup / 100, tx = v.tax / 100;
      var work = r2(v.work);
      var mx = r2(v.mat * (1 + mk));
      var trip = v.trip > 0 ? v.trip : 0;
      var topup = v.minimum > 0 ? Math.max(0, r2(v.minimum - (work + mx + trip))) : 0;
      var taxAmt = r2(mx * tx);
      var total = r2(work + mx + trip + topup + taxAmt);
      var kept = r2(total - taxAmt - v.mat);
      var allh = v.hours + v.drive / 60;
      var real = r2(kept / allh);
      var markupAmt = r2(mx - v.mat);
      var margin = mx > 0 ? markupAmt / mx : 0;
      var forMargin = mk < 1 ? mk / (1 - mk) : 0;
      var flags = [];
      if (v.mat > 0 && mk > 0)
        flags.push({ level: "good", text: "A " + p1(mk) + " markup keeps " + p1(margin) + " of the materials bill (that is the margin). To keep " + p1(mk) + " of the bill, mark up " + (mk < 1 ? p1(forMargin) : "more than 100%") + "." });
      if (topup > 0)
        flags.push({ level: "warn", text: "This job is under your minimum, so a " + m2(topup) + " top-up is added. The markup changes nothing on the bill here: it only moves money between the lines." });
      if (v.mat > 0 && mk === 0)
        flags.push({ level: "warn", text: "No markup: you carry the store run, the returns and the parts warranty for free." });
      return {
        out: { work: work, mat_billed: mx, markup_amt: markupAmt, margin: margin, for_margin: forMargin, trip: trip,
               topup: topup, tax: taxAmt, total: total, kept: kept, hours: allh, real: real },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
