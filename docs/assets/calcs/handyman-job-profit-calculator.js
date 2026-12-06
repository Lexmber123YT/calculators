/* One finished handyman job: real profit, profit %, and real pay per hour once drive and supply-run time count.
   Same math as the Handyman Job Profit & Change Order Kit (Job Log tab, one row, no change orders).
   Held at the kit's way: overhead per hour = monthly overhead / hours you work in a month, charged on every hour
   of the job (on site and driving); the truck is miles x cost per mile. */
(function (root) {
  "use strict";
  function m2(x) { var a = Math.abs(x); return (x < 0 ? "-$" : "$") + a.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function up5(x) { return Math.ceil(Number((x / 5).toPrecision(12))) * 5; }

  (root.CDT_CALCS = root.CDT_CALCS || {})["handyman-job-profit-calculator"] = {
    fields: [
      { name: "price", label: "What the job brought in", min: 0, max: 100000 },
      { name: "parts", label: "Parts and materials", min: 0, allowZero: true, max: 100000 },
      { name: "site", label: "Hours on site", min: 0, max: 200 },
      { name: "drive", label: "Drive and supply-run hours", min: 0, allowZero: true, max: 100 },
      { name: "miles", label: "Miles", min: 0, allowZero: true, max: 2000 },
      { name: "cpm", label: "Truck cost per mile", min: 0, allowZero: true, max: 5 },
      { name: "overhead", label: "Monthly overhead", min: 0, allowZero: true, max: 100000 },
      { name: "month_hours", label: "Hours you work in a month", min: 1, max: 400 },
      { name: "goal", label: "Real hourly you aim to keep", min: 0, allowZero: true, max: 1000 }
    ],
    compute: function (v) {
      var oh_hr = v.overhead / v.month_hours;
      var truck = v.miles * v.cpm;
      var hrs = v.site + v.drive;
      var overhead = hrs * oh_hr;
      var profit = v.price - v.parts - truck - overhead;
      var hourly = profit / hrs;
      var pct = profit / v.price;
      var naive = (v.price - v.parts) / v.site;
      var verdict = profit < 0 ? "Loses money" : (hourly < v.goal ? "Under your goal" : "Pays");
      var need = up5(v.parts + truck + overhead + v.goal * hrs);
      var flags = [];
      if (verdict === "Pays") flags.push({ level: "good", text: "This job pays: " + m2(hourly) + " an hour, all hours counted, against your " + m2(v.goal) + " goal." });
      else flags.push({ level: "warn", text: verdict + ": " + m2(hourly) + " an hour, all hours counted. A price of about " + m2(need) + " would have reached your " + m2(v.goal) + " goal." });
      if (v.drive > 0 && v.drive / hrs >= 0.2)
        flags.push({ level: "warn", text: "Driving and supply runs were " + Math.round(v.drive / hrs * 100) + "% of the hours. A trip charge or one well-planned parts run covers a lot of that." });
      return {
        out: { brought: v.price, truck: truck, overhead: overhead, profit: profit, pct: pct, hrs: hrs, hourly: hourly,
               naive: naive, verdict: verdict, need: need, oh_hr: oh_hr },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
