/* Food cost % and the menu price that hits a target. Same math as the Food Truck Event Profit & Tax Set-Aside Kit
   (Menu Costing tab): cost per serving = ingredients + packaging; card & app fee = price x fee %, to the cent;
   profit per serving = price - cost - fee; food cost % = cost / price; price to hit the target = cost / target,
   rounded UP to the next quarter; "if prices rise" = (ingredients x (1 + rise) + packaging) / price.
   The kit adds the ingredients up from a recipe; here you type the total. */
(function (root) {
  "use strict";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function upq(x) { return Math.ceil(Number((x * 4).toPrecision(12))) / 4; }
  function pct0(x) { return Math.round(Number((x * 100).toPrecision(12))) + "%"; }
  function m2(x) { return "$" + x.toFixed(2); }

  (root.CDT_CALCS = root.CDT_CALCS || {})["food-cost-percentage-calculator"] = {
    fields: [
      { name: "price", label: "Menu price", min: 0, max: 500 },
      { name: "ingredients", label: "Ingredient cost per plate", min: 0, max: 500 },
      { name: "packaging", label: "Packaging per plate", min: 0, allowZero: true, max: 100 },
      { name: "target", label: "Food cost target", min: 0, max: 100 },
      { name: "card", label: "Card and app fees", min: 0, allowZero: true, max: 30 },
      { name: "rise", label: "What-if: ingredient prices rise by", min: 0, allowZero: true, max: 200 }
    ],
    compute: function (v) {
      var tgt = v.target / 100, card = v.card / 100, rise = v.rise / 100;
      var cost = v.ingredients + v.packaging;
      var fee = r2(v.price * card);
      var profit = v.price - cost - fee;
      var fcp = cost / v.price;
      var priceAt = upq(cost / tgt);
      var fcpRise = (v.ingredients * (1 + rise) + v.packaging) / v.price;
      var on = fcp <= tgt;
      var verdict = on ? "On target" + (fcpRise > tgt ? " (over target if ingredients rise " + pct0(rise) + ")" : "")
                       : "Over target: charge " + m2(priceAt) + " to reach " + pct0(tgt);
      var margin = profit / v.price;
      var flags = [];
      if (cost >= v.price) flags.push({ level: "warn", text: "This plate costs as much as you charge for it or more. Every sale loses money before the truck, fuel and your time." });
      else if (!on) flags.push({ level: "warn", text: verdict + ". Or trim the plate: at " + m2(v.price) + " the cost has to be " + m2(v.price * tgt) + " or less." });
      else if (fcpRise > tgt) flags.push({ level: "warn", text: "On target today, but a " + pct0(rise) + " rise in ingredient prices puts it over. Worth watching." });
      else flags.push({ level: "good", text: "On target, with room for a " + pct0(rise) + " rise in ingredient prices." });
      return {
        out: { cost: cost, fee: fee, profit: profit, fcp: fcp, price_at: priceAt, fcp_rise: fcpRise, verdict: verdict, margin: margin },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
