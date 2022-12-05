sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel"
], function (BaseController, JSONModel) {
	"use strict";

	return BaseController.extend("ZHCM_XSSVTV.PowerOfAttorney.controller.App", {

		onInit: function () {
			var fnSetAppNotBusy = function () {
				this.getModel("appView").setProperty("/appBusy", false);
			};

			// disable busy indication when the metadata is loaded and in case of errors
			this.getOwnerComponent().getModel().metadataLoaded().then(fnSetAppNotBusy.bind(this));
			this.getOwnerComponent().getModel().attachMetadataFailed(fnSetAppNotBusy.bind(this));

			// apply content density mode to root view
			this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());
		}
	});

});