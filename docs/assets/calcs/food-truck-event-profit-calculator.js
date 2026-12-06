/* Food truck event profit and the apply-or-skip verdict for one event. Same math as the Food Truck Festival Season
   Planner & Upfront Cash Kit (Event Shortlist tab, an event still marked Considering):
   profit = sales x (1 - food % - card %) - booth fee at those sales - (application + power & other fees
            + helpers x helper pay x hours + fuel per day x days);
   booth fee: flat, % of sales, the larger of a % and a flat minimum, or none.
   Held at the kit's defaults: card & app fees 2.7%, helper pay $16 an hour, fuel, propane & generator $70 a day,
   slow-day test 25% lower sales, no guaranteed sales from the organizer. */
(function (root) {
  "use strict";
  var CARD = 0.027, HELP = 16, FUEL = 70, SLOW = 0.25;
  var FLAT = "Flat fee", PCTF = "% of sales", MINF = "% with flat minimum", NOFEE = "No booth fee";

  // Excel's TEXT(x,"$#,##0.00") / TEXT(x,"$#,##0"): round half away from zero, commas, minus before the $.
  function money(x, dec) {
    var neg = x < 0, a = Math.abs(x), f = Math.pow(10, dec);
    a = Math.round(Number((a * f).toPrecision(12))) / f;
    var s = a.toFixed(dec), parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg && a !== 0 ? "-" : "") + "$" + parts.join(".");
  }

  (root.CDT_CALCS = root.CDT_CALCS || {})["food-truck-event-profit-calculator"] = {
    fields: [
      { name: "sales", label: "Expected sales", min: 0, max: 1000000 },
      { name: "hours", label: "Hours in all", min: 0, max: 500 },
      { name: "days", label: "Event days", min: 1, max: 30, integer: true },
      { name: "helpers", label: "Paid helpers", min: 0, allowZero: true, max: 20, integer: true },
      { name: "feetype", label: "How the booth fee works", choices: [FLAT, PCTF, MINF, NOFEE] },
      { name: "flat", label: "Flat fee or minimum", min: 0, allowZero: true, max: 100000 },
      { name: "feepct", label: "Fee % of sales", min: 0, allowZero: true, max: 100 },
      { name: "fees", label: "Application, power and other fees", min: 0, allowZero: true, max: 100000 },
      { name: "food", label: "Food and packaging cost", min: 0, allowZero: true, max: 100 },
      { name: "target", label: "Target profit per hour", min: 0, max: 1000 }
    ],
    compute: function (v) {
      var a = 1 - v.food / 100 - CARD, p = v.feepct / 100, ft = v.feetype;
      if (a <= 0) return { error: "Food cost plus card fees can't be 100% of sales or more. Check the food cost %." };
      var fixed = v.fees + v.helpers * HELP * v.hours + FUEL * Math.max(1, v.days);
      function feeAt(s) { return ft === FLAT ? v.flat : ft === PCTF ? p * s : ft === MINF ? Math.max(v.flat, p * s) : 0; }
      function profitAt(s) { return s * a - feeAt(s) - fixed; }
      function salesFor(z) {
        var d = a - p, s1 = (v.flat + fixed + z) / a, s2 = (fixed + z) / d;
        if (ft === FLAT) return s1;
        if (ft === PCTF) return d > 0 ? s2 : "";
        if (ft === MINF) return p * s1 <= v.flat ? s1 : (d > 0 ? s2 : "");
        return (fixed + z) / a;
      }
      var fee = feeAt(v.sales), profit = profitAt(v.sales), ph = profit / v.hours;
      var slowph = profitAt(v.sales * (1 - SLOW)) / v.hours;
      var be = salesFor(0), tgts = salesFor(v.target * v.hours);
      var tg = money(v.target, 2), verdict;
      if (ph >= v.target)
        verdict = "Apply: about " + money(ph, 2) + " an hour, at or above your " + tg + " target; if sales drop 25% it is " + money(slowph, 2) + " an hour";
      else if (ph < 0)
        verdict = "Skip: expected to lose money, about " + money(-ph, 2) + " an hour";
      else
        verdict = "Skip: about " + money(ph, 2) + " an hour is under your " + tg + " target" +
          (typeof tgts === "number" && tgts > v.sales ? "; it needs about " + money(tgts, 0) + " in sales to reach it (you expect " + money(v.sales, 0) + ")" : "");
      var flags = [];
      if (ph >= v.target) {
        flags.push({ level: "good", text: "Worth applying at these numbers." });
        if (slowph < v.target) flags.push({ level: "warn", text: "A slow day (sales 25% lower) drops it to " + money(slowph, 2) + " an hour, under your target. Ask about last year's crowd before you pay." });
      } else {
        flags.push({ level: "warn", text: verdict + "." });
      }
      if ((ft === PCTF || ft === MINF) && p === 0) flags.push({ level: "warn", text: "The fee % is 0. Type the organizer's percent, or pick Flat fee." });
      if ((ft === FLAT || ft === MINF) && v.flat === 0) flags.push({ level: "warn", text: "The flat fee or minimum is $0. Type it, or pick No booth fee." });
      return {
        out: { fee: fee, profit: profit, ph: ph, slowph: slowph, be: be, tgts: tgts, verdict: verdict,
               be_show: typeof be === "number" ? be : "No sales level breaks even",
               tgts_show: typeof tgts === "number" ? tgts : "No sales level reaches it" },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
