/**
 * CarWo Buchungs-Embed
 * Einbindung auf carwo.de / www.carwo.de:
 *
 * <div id="carwo-booking"></div>
 * <script
 *   src="https://MIETAPP-HOST/embed/carwo-booking.js"
 *   data-target="#carwo-booking"
 *   data-base="https://MIETAPP-HOST"
 *   async
 * ></script>
 */
(function () {
  "use strict";

  var script =
    document.currentScript ||
    (function () {
      var list = document.getElementsByTagName("script");
      return list[list.length - 1] || null;
    })();

  if (!script) return;

  var baseAttr = script.getAttribute("data-base");
  var base = (baseAttr || script.src.replace(/\/embed\/carwo-booking\.js.*$/, "")).replace(
    /\/$/,
    "",
  );
  var targetSelector = script.getAttribute("data-target") || "#carwo-booking";
  var height = script.getAttribute("data-height") || "900";
  var start = script.getAttribute("data-start") || "";
  var end = script.getAttribute("data-end") || "";

  function mount() {
    var target = document.querySelector(targetSelector);
    if (!target) {
      if (typeof console !== "undefined") {
        console.warn("[CarWo Embed] Ziel nicht gefunden:", targetSelector);
      }
      return;
    }

    var params = new URLSearchParams();
    params.set("embed", "1");
    if (start) params.set("start", start);
    if (end) params.set("end", end);

    var iframe = document.createElement("iframe");
    iframe.src = base + "/buchen?" + params.toString();
    iframe.title = "CarWo Camper mieten";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.style.width = "100%";
    iframe.style.minHeight = String(height).replace(/px$/, "") + "px";
    iframe.style.border = "0";
    iframe.style.borderRadius = "16px";
    iframe.style.display = "block";
    iframe.setAttribute("allow", "clipboard-write");

    target.innerHTML = "";
    target.appendChild(iframe);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
