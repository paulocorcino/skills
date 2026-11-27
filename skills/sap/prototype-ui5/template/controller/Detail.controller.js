sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/routing/History"
], function (Controller, History) {
  "use strict";

  return Controller.extend("proto.app.controller.Detail", {
    // Listens to the Targets "display" event rather than patternMatched: on a deep link the view is
    // created after the route matched, and display also fires for every variant of this screen.
    onInit: function () {
      this.getOwnerComponent().getRouter().getTargets().attachDisplay(this._onDisplay, this);
    },

    _onDisplay: function (oEvent) {
      if (oEvent.getParameter("view") !== this.getView()) {
        return;
      }
      var sId = oEvent.getParameter("data").id;
      var oComponent = this.getOwnerComponent();
      oComponent.dataLoaded.then(function () {
        var aItems = oComponent.getModel().getProperty("/items");
        var iIndex = aItems.map(function (o) { return o.id; }).indexOf(sId);
        this.getView().bindElement(iIndex < 0 ? "/missing" : "/items/" + iIndex);
      }.bind(this));
    },

    onNavBack: function () {
      if (History.getInstance().getPreviousHash() !== undefined) {
        window.history.go(-1);
      } else {
        this.getOwnerComponent().getRouter().navTo("list", {}, true);
      }
    }
  });
});
