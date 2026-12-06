/* Mini session day: what it really pays. Same math as the Photographer Season Cash Flow, Mini Session & Print Sales
   Kit (Mini Day Planner tab, one setup column).
   Held at the kit's defaults: card and payment fees 3%, gallery and delivery cost $4 per client.
   Page shortcuts that give the same answer in the workbook: the location, set and helper costs are one "day costs"
   number; extra-image sales are "share who buy" x "what each buyer spends"; editing and admin minutes are one number. */
(function (root) {
  "use strict";
  var FEE = 0.03, GAL = 4;
  function clean(x) { return Number(x.toPrecision(12)); }
  function up(x) { var y = clean(x); return y >= 0 ? Math.ceil(y) : -Math.ceil(-y); }   // Excel ROUNDUP / -INT(-x) for x>0
  function rnd(x) { var y = clean(x); return y >= 0 ? Math.round(y) : -Math.round(-y); } // Excel ROUND(x,0)
  function d0(x) { return "$" + rnd(x).toLocaleString("en-US"); }                       // Excel TEXT(x,"$#,##0"), x >= 0
  function m2(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["mini-session-pricing-calculator"] = {
    fields: [
      { name: "offered", label: "Slots you'll offer", min: 0, max: 100, integer: true },
      { name: "fill", label: "Slots you expect to fill", min: 0, max: 100, integer: true },
      { name: "minutes", label: "Minutes per slot", min: 5, max: 240, integer: true },
      { name: "price", label: "Price per slot", min: 0, max: 10000 },
      { name: "share", label: "Clients who buy extra images", min: 0, allowZero: true, max: 100 },
      { name: "spend", label: "What each of those buyers spends", min: 0, allowZero: true, max: 10000 },
      { name: "daycosts", label: "Day costs", min: 0, allowZero: true, max: 100000 },
      { name: "setup", label: "Setup, travel and pack-down hours", min: 0, allowZero: true, max: 24 },
      { name: "perclient", label: "Editing and admin minutes per client", min: 0, allowZero: true, max: 600 },
      { name: "goal", label: "Profit you want per working hour", min: 0, allowZero: true, max: 5000 }
    ],
    compute: function (v) {
      var filled = Math.min(v.fill, v.offered);
      var upsell = (v.share / 100) * v.spend;                 // extra-image money per client
      var fixed = v.daycosts;
      var net = (v.price + upsell) * (1 - FEE) - GAL;          // what one filled slot adds
      var slots = filled * v.price;
      var xm = filled * upsell;
      var moneyIn = slots + xm;
      var fees = moneyIn * FEE;
      var costs = fixed + filled * GAL;
      var profit = moneyIn - fees - costs;
      var shootH = v.offered * v.minutes / 60;
      var hours = shootH + v.setup + filled * v.perclient / 60;
      var perHour = profit / hours;
      var perClient = profit / filled;
      var be, n;
      if (fixed === 0) be = "0: no fixed costs";
      else if (net <= 0) be = "Never at this price";
      else { n = up(fixed / net); be = n > v.offered ? n + ": more than your slots" : n + " of " + v.offered + " slots"; }
      var goalPrice = Math.max(0, 5 * up(((v.goal * hours + fixed + filled * GAL) / (filled * (1 - FEE)) - upsell) / 5));
      var check = v.fill > v.offered ? "More to fill than you offer"
                : profit < 0 ? "Loses money"
                : profit / hours < v.goal ? "Under your hourly goal" : "Good";
      function line(frac) {
        var k = rnd(v.offered * frac);
        var p = k * net - fixed;
        var h = shootH + v.setup + k * v.perclient / 60;
        var neg = p < 0 ? "-" : "";
        return k + " slot" + (k === 1 ? "" : "s") + ": " + neg + d0(Math.abs(p)) +
               (h > 0 ? ", " + neg + d0(Math.abs(p) / h) + " an hour" : "");
      }
      var flags = [];
      if (v.fill > v.offered) flags.push({ level: "warn", text: "You expect to fill more slots than you offer, so this counts all " + v.offered + "." });
      if (check === "Good") flags.push({ level: "good", text: "The day clears your " + m2(v.goal) + " an hour goal, every working hour counted." });
      else if (check === "Loses money") flags.push({ level: "warn", text: "The day loses money as set up. A slot price of about " + m2(goalPrice) + " would reach your goal." });
      else if (check === "Under your hourly goal") flags.push({ level: "warn", text: "Under your " + m2(v.goal) + " an hour goal. A slot price of about " + m2(goalPrice) + " would reach it." });
      if (n && n > v.offered) flags.push({ level: "warn", text: "Covering the day's costs takes more bookings than you offer." });
      if (be === "Never at this price") flags.push({ level: "warn", text: "At this price no number of bookings covers the day's costs." });
      return {
        out: { slots_money: slots, x_money: xm, money_in: moneyIn, fees: fees, costs: costs, profit: profit,
               per_client: perClient, shoot_h: shootH, hours: hours, per_hour: perHour, breakeven: be,
               goal_price: goalPrice, check: check, half: line(0.5), three: line(0.75), all: line(1) },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
