sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "proto/app/switcher"
], function (Controller, switcher) {
  "use strict";

  // Screens are routes; a screen's variants are alternative targets of the same route, chosen by ?variant= in the hash.
  // Routes carry no target of their own: this controller displays the target of the selected variant.
  return Controller.extend("proto.app.controller.App", {
    onInit: function () {
      this._router = this.getOwnerComponent().getRouter();
      this._screens = this.getOwnerComponent().getManifestEntry("/sap.ui5/config/screens");
      this._bar = switcher.mount(this._screens, {
        onScreen: function (oScreen) {
          this._router.navTo(oScreen.route, oScreen.params || {});
        }.bind(this),
        onVariant: function (sKey) {
          var oArgs = Object.assign({}, this._args, { "?query": { variant: sKey } });
          this._router.navTo(this._screen.route, oArgs, true);
        }.bind(this)
      });
      this._router.attachRouteMatched(this._onRouteMatched, this);
      this._router.initialize();
    },

    _onRouteMatched: function (oEvent) {
      var sRoute = oEvent.getParameter("name");
      var oArgs = oEvent.getParameter("arguments");
      var oScreen = this._screens.filter(function (s) { return s.route === sRoute; })[0];
      var aVariants = (oScreen && oScreen.variants) || [];
      var sKey = (oArgs["?query"] || {}).variant;
      var oVariant = aVariants.filter(function (v) { return v.key === sKey; })[0] || aVariants[0];
      this._screen = oScreen;
      this._args = oArgs;
      // Screens read the route arguments from the Targets "display" event (see Detail.controller.js).
      this._router.getTargets().display(oVariant ? oVariant.target : sRoute, oArgs);
      this._bar.update(oScreen, oVariant);
    }
  });
});
