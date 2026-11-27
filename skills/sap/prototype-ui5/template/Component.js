sap.ui.define([
  "sap/ui/core/UIComponent",
  "sap/ui/model/json/JSONModel"
], function (UIComponent, JSONModel) {
  "use strict";

  return UIComponent.extend("proto.app.Component", {
    metadata: { manifest: "json", interfaces: ["sap.ui.core.IAsyncContentCreation"] },

    init: function () {
      UIComponent.prototype.init.apply(this, arguments);
      // One in-memory model shared by every screen and variant, so navigating keeps state. Reload resets it.
      var oData = new JSONModel();
      this.dataLoaded = oData.loadData(sap.ui.require.toUrl("proto/app/model/data.json"));
      this.setModel(oData);
      // The router is initialized by the App controller, after it subscribes to route matches.
    }
  });
});
