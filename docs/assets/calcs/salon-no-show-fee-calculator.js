/* Salon no-show fee and what no-shows cost. Same math as the Booth Renter Client Rebooking, No-Show & Win-Back Kit
   (Policy & Goals settings, Missed Appointments columns K-R, Scoreboard month-by-month line).
   Every no-show counts as missed; a late cancel counts when it comes inside your notice window.
   Fee due = the ticket x your percent, or your flat fee, never more than the ticket, rounded to the cent.
   The deposit held is kept up to the fee; anything over the fee goes back. Money lost = ticket minus what you kept.
   Held: no fees waived and nothing collected after the fact (so money lost is before any fee you chase later). */
(function (root) {
  "use strict";
  var PCT = "Percent of the ticket", FLAT = "Flat dollars";
  function r2(x) { var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * 100).toPrecision(12))) / 100; }
  function mt(x) {
    var w = Math.abs(x - Math.round(x)) < 0.005;
    return "$" + x.toLocaleString("en-US", { minimumFractionDigits: w ? 0 : 2, maximumFractionDigits: w ? 0 : 2 });
  }

  (root.CDT_CALCS = root.CDT_CALCS || {})["salon-no-show-fee-calculator"] = {
    fields: [
      { name: "ticket", label: "Average ticket", min: 0, max: 5000 },
      { name: "minutes", label: "Chair time per visit", min: 0, max: 600 },
      { name: "noshows", label: "No-shows a month", min: 0, allowZero: true, max: 200, integer: true },
      { name: "late", label: "Late cancels a month", min: 0, allowZero: true, max: 200, integer: true },
      { name: "feetype", label: "How the fee is worked out", choices: [PCT, FLAT] },
      { name: "feepct", label: "Fee as a percent of the ticket", min: 0, allowZero: true, max: 100 },
      { name: "feeflat", label: "Flat fee", min: 0, allowZero: true, max: 5000 },
      { name: "deposit", label: "Deposit you hold per booking", min: 0, allowZero: true, max: 5000 }
    ],
    compute: function (v) {
      var missed = v.noshows + v.late;
      if (missed === 0) return { error: "Enter at least one no-show or late cancel a month." };
      var raw = v.feetype === PCT ? v.ticket * Math.min(1, v.feepct / 100) : v.feeflat;
      var fee = r2(Math.min(v.ticket, raw));
      var kept = Math.min(fee, v.deposit);
      var still = fee - kept;
      var giveback = Math.max(0, v.deposit - fee);
      var lostEach = Math.max(0, v.ticket - kept);
      var lost = missed * lostEach;
      var hrs = missed * v.minutes / 60;
      var owed = missed * still;
      var flags = [];
      if (v.feetype === FLAT && v.feeflat > v.ticket)
        flags.push({ level: "warn", text: "Your flat fee is more than the ticket, so the fee stops at the full " + mt(v.ticket) + "." });
      if (v.deposit > 0 && giveback > 0)
        flags.push({ level: "good", text: "Your " + mt(v.deposit) + " deposit covers the whole fee. Send back " + mt(giveback) + " each time (or keep it all, if your written policy says so)." });
      else if (v.deposit > 0)
        flags.push({ level: "warn", text: "The deposit covers " + mt(kept) + " of the " + mt(fee) + " fee. The other " + mt(still) + " is a text and a wait each time." });
      else if (fee > 0)
        flags.push({ level: "warn", text: "No deposit: every " + mt(fee) + " fee has to be chased after the fact, and many never get paid." });
      return {
        out: { missed: missed, fee: fee, kept: kept, still: still, giveback: giveback, lost: lost, hrs: hrs, owed: owed,
               lost_year: lost * 12, hrs_year: hrs * 12, owed_year: owed * 12, per_hour: lost / hrs },
        flags: flags
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
