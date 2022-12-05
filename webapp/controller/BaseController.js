sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/UIComponent",
	"sap/ui/core/routing/History"
], function (Controller, UIComponent, History) {
	"use strict";

	return Controller.extend("ZHCM_XSSVTV.PowerOfAttorney.controller.BaseController", {
		getRouter: function () {
			return UIComponent.getRouterFor(this);
		},

		getModel: function (sName) {
			return this.getView().getModel(sName);
		},

		setModel: function (oModel, sName) {
			return this.getView().setModel(oModel, sName);
		},

		getResourceBundle: function () {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		},

		onNavBack: function () {
			var sPreviousHash = History.getInstance().getPreviousHash();
			if (sPreviousHash !== undefined) {
				history.go(-1);
			} else {
				this.getRouter().navTo("worklist", {}, true);
			}
		},

		openCloseDialog: function (oEvent) {
			var oButton = oEvent.getSource(),
				sId = oButton.data("id"),
				oHelpDialog = this.byId(sId);
			if (oHelpDialog) {
				if (oHelpDialog.isOpen()) {
					oHelpDialog.close();
				} else {
					oHelpDialog.open();
				}
			}
		}
	});

});