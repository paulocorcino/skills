sap.ui.define([
  "sap/ui/core/mvc/Controller"
], function (Controller) {
  "use strict";

  return Controller.extend("proto.app.controller.List", {
    onItemPress: function (oEvent) {
      var sId = oEvent.getSource().getBindingContext().getProperty("id");
      this.getOwnerComponent().getRouter().navTo("detail", { id: sId });
    }
  });
});
