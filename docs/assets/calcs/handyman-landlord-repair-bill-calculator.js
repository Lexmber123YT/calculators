/* One finished repair call for a landlord: what to bill, and what it really paid per hour.
   Same math as the Handyman Work Order & Landlord Statement Kit (Work Orders tab, one finished, unbilled row):
   labor = hours on site x hourly rate, to the cent; trip charge once per finished visit;
   materials billed = what you paid x (1 + markup), to the cent; amount = labor + trip + materials billed;
   your pay = amount - what you paid for materials; real hourly = your pay / (hours on site + drive and supply-run hours).
   Over the landlord's approval limit (limit > 0) with no yes yet = get approval before you bill.
   The verdict uses the kit's Landlord Scorecard lines: target or more = worth it, 75% of target or more = thin. */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["handyman-landlord-repair-bill-calculator"] = {
    fields: [
      { name: "hours", label: "Hours on site", min: 0, allowZero: true, max: 200 },
      { name: "drive", label: "Drive and supply-run hours", min: 0, allowZero: true, max: 100 },
      { name: "mat", label: "Materials you paid", min: 0, allowZero: true, max: 100000 },
      { name: "rate", label: "Your hourly rate", min: 0, max: 1000 },
      { name: "trip", label: "Trip charge", min: 0, allowZero: true, max: 1000 },
      { name: "markup", label: "Markup on materials", min: 0, allowZero: true, max: 500 },
      { name: "limit", label: "Landlord's approval limit", min: 0, allowZero: true, max: 100000 },
      { name: "target", label: "Real hourly you aim for", min: 0, allowZero: true, max: 1000 }
    ],
    compute: function (v) {
      var allh = v.hours + v.drive;
      if (!(allh > 0)) return { error: "Type the hours on site or the drive hours: a call takes some time." };
      var labor = v.hours > 0 ? r2(v.hours * v.rate) : 0;
      var trip = r2(v.trip);
      var matBilled = r2(v.mat * (1 + v.markup / 100));
      var amount = r2(labor + trip + matBilled);
      var pay = r2(amount - v.mat);
      var real = pay / allh;
      var over = v.limit > 0 && amount > v.limit;
      var reason = over ? 1 : 2;
      var approval = over ? "Over the limit: get a yes before you bill" : (v.limit > 0 ? "Under the limit" : "No limit set");
      var verdict = v.target > 0 ? (real >= v.target ? "Worth it" : (real >= 0.75 * v.target ? "Thin: look at the rate and trip charge" : "Reprice or step back")) : "No target set";
      var tripShare = amount > 0 ? trip / amount : 0;
      var flags = [];
      if (over) flags.push({ level: "warn", text: "This bill (" + m2(amount) + ") is over the " + m2(v.limit) + " approval limit. Get the landlord's yes in writing before you send it, or before you start next time." });
      if (v.target > 0) flags.push({ level: real >= v.target ? "good" : "warn", text: verdict + ": " + m2(real) + " an hour with the drive counted, against your " + m2(v.target) + " target." });
      if (v.drive > 0 && v.trip > 0 && trip < v.drive * v.rate)
        flags.push({ level: "warn", text: "The trip charge (" + m2(trip) + ") pays less than your rate for the drive time (" + m2(r2(v.drive * v.rate)) + "). Batching a landlord's small jobs into one visit helps." });
      return {
        out: { labor: labor, trip: trip, mat_billed: matBilled, amount: amount, pay: pay, real: real, hours_all: allh,
               reason: reason, approval: approval, verdict: verdict, trip_share: tripShare },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
