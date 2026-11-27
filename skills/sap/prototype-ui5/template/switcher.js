// PROTOTYPE ONLY. Floating bar with the screen map and the variant switcher, built in plain DOM
// outside the UI5 control tree so it can never be mistaken for business UI. Delete it at handoff.
sap.ui.define([], function () {
  "use strict";

  var BAR = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;" +
    "display:flex;align-items:center;gap:4px;padding:6px 10px;border-radius:999px;background:#111;color:#fff;" +
    "font:13px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);outline:2px dashed #ff0;white-space:nowrap";
  var BUTTON = "background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:2px 8px";
  var MENU = "position:absolute;bottom:calc(100% + 8px);left:0;min-width:100%;margin:0;padding:6px 0;list-style:none;" +
    "background:#111;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.4);outline:2px dashed #ff0";

  function el(sTag, sCss, sText) {
    var o = document.createElement(sTag);
    if (sCss) { o.style.cssText = sCss; }
    if (sText) { o.textContent = sText; }
    return o;
  }

  return {
    // aScreens: manifest config.screens. oHandlers: { onScreen(oScreen), onVariant(sKey) }.
    mount: function (aScreens, oHandlers) {
      var oScreen, aVariants = [], iIndex = 0;
      var oBar = el("div", BAR);
      oBar.setAttribute("role", "toolbar");
      oBar.setAttribute("aria-label", "Prototype navigation");

      var oScreensButton = el("button", BUTTON + ";font-weight:600");
      oScreensButton.setAttribute("aria-haspopup", "true");
      oScreensButton.setAttribute("aria-expanded", "false");
      var oMenu = el("ul", MENU);
      oMenu.hidden = true;
      aScreens.forEach(function (s) {
        var oItem = el("li");
        var oLink = el("button", BUTTON + ";display:block;width:100%;text-align:left;padding:6px 14px", s.name);
        oLink.addEventListener("click", function () { toggleMenu(false); oHandlers.onScreen(s); });
        oItem.appendChild(oLink);
        oMenu.appendChild(oItem);
      });
      function toggleMenu(bOpen) {
        oMenu.hidden = !bOpen;
        oScreensButton.setAttribute("aria-expanded", String(bOpen));
      }
      oScreensButton.addEventListener("click", function () { toggleMenu(oMenu.hidden); });

      var oVariantBox = el("span", "display:flex;align-items:center;border-left:1px solid #555;margin-left:4px;padding-left:4px");
      var oPrev = el("button", BUTTON, "←");
      oPrev.setAttribute("aria-label", "Previous variant");
      var oLabel = el("span");
      var oNext = el("button", BUTTON, "→");
      oNext.setAttribute("aria-label", "Next variant");
      oVariantBox.append(oPrev, oLabel, oNext);
      function step(i) {
        if (aVariants.length < 2) { return; }
        oHandlers.onVariant(aVariants[(iIndex + i + aVariants.length) % aVariants.length].key);
      }
      oPrev.addEventListener("click", function () { step(-1); });
      oNext.addEventListener("click", function () { step(1); });

      var oWrap = el("span", "position:relative");
      oWrap.append(oScreensButton, oMenu);
      oBar.append(el("span", "opacity:.7;padding:0 4px", "PROTOTYPE"), oWrap, oVariantBox);
      document.body.appendChild(oBar);

      // Arrow keys cycle variants only while no app control holds focus:
      // UI5 tables, lists and inputs use the arrow keys for their own keyboard navigation.
      document.addEventListener("keydown", function (oEvent) {
        var oActive = document.activeElement;
        var bIdle = !oActive || oActive === document.body || oBar.contains(oActive);
        if (oEvent.key === "Escape") { toggleMenu(false); }
        if (bIdle && (oEvent.key === "ArrowLeft" || oEvent.key === "ArrowRight")) {
          step(oEvent.key === "ArrowLeft" ? -1 : 1);
        }
      });

      return {
        update: function (oNewScreen, oVariant) {
          oScreen = oNewScreen;
          aVariants = (oScreen && oScreen.variants) || [];
          iIndex = Math.max(0, aVariants.indexOf(oVariant));
          oScreensButton.textContent = (oScreen ? oScreen.name : "Screens") + " ▴";
          oVariantBox.style.display = aVariants.length > 1 ? "flex" : "none";
          if (oVariant) {
            oLabel.textContent = oVariant.key + (oVariant.name ? " - " + oVariant.name : "") +
              " (" + (iIndex + 1) + "/" + aVariants.length + ")";
          }
        }
      };
    }
  };
});
