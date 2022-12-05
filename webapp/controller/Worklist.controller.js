sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"../model/formatter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function (BaseController, JSONModel, formatter, Filter, FilterOperator) {
	"use strict";

	return BaseController.extend("ZHCM_XSSVTV.PowerOfAttorney.controller.Worklist", {

		formatter: formatter,

		onInit: function () {
			this._aTableSearchState = [];
			var oBus = this.getOwnerComponent().getEventBus();
			oBus.subscribe("crudChannel", "refreshTable", this.onRefeshTable, this);
		},

		onRefeshTable: function () {
			this.byId("table").getBinding("items").refresh(true);
		},

		onUpdateFinished: function (oEvent) {
			var sTitle,
				oTable = oEvent.getSource(),
				iTotalItems = oEvent.getParameter("total");
			if (iTotalItems && oTable.getBinding("items").isLengthFinal()) {
				sTitle = this.getResourceBundle().getText("worklistTableTitleCount", [iTotalItems]);
			} else {
				sTitle = this.getResourceBundle().getText("worklistTableTitle");
			}
			this.getModel("appView").setProperty("/worklistTableTitle", sTitle);
		},

		onDisplay: function (oEvent) {
			var oData = oEvent.getSource().getBindingContext().getObject();
			this.getRouter().navTo("object", {
				"Keys": {
					"Mode": "display",
					"Orgeh": oData.Orgeh,
					"Pernr": oData.Pernr,
					"Seqnr": oData.Seqnr,
					"Sprps": oData.Sprps,
					"Subty": oData.Subty,
					"PoaType": oData.PoaType,
					"ValidFrom": oData.ValidFrom,
					"ValidTo": oData.ValidTo
				}
			});
		},

		onCreate: function (oEvent) {
			this.getRouter().navTo("object", {
				Keys: {
					Mode: "create",
					Pernr: this.getModel("appView").getProperty("/selectedPernr")
				}
			});
		},

		onSuggestSelected: function (oEvent) {
			var oItem = oEvent.getParameter("selectedItem");
			if (oItem) {
				var oData = oItem.getBindingContext().getObject();
				this.byId("table").getBinding("items").filter([new Filter("Pernr", "EQ", oData.Pernr)]);
				this.byId("table").getBinding("items").resume();
			}
		},

		showValueHelp: function (oEvent) {
			this.openCloseDialog(oEvent);
			var sFilterValue = oEvent.getSource().getValue(),
				aFilters = sFilterValue ? this._formEmpFilter(sFilterValue) : [];
			this.byId("employeeDialogTable").getBinding("items").filter(aFilters);
			this.getModel("appView").setProperty("/filterEmployeeValue", sFilterValue);
		},

		onSuggest: function (oEvent) {
			var sValue = oEvent.getParameter("suggestValue"),
				aFilters = sValue ? this._formEmpFilter(sValue) : [];
			oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
		},

		onSearchEmployee: function (oEvent) {
			var sFilterValue = oEvent.getSource().getValue(),
				aFilters = sFilterValue ? this._formEmpFilter(sFilterValue) : [];
			this.byId("employeeDialogTable").getBinding("items").filter(aFilters);
		},

		_formEmpFilter: function (sFilterValue) {
			var aFilters = [new Filter({
				filters: [new Filter("EmployeeFirstName", FilterOperator.Contains, sFilterValue), new Filter("EmployeeName", FilterOperator.Contains,
					sFilterValue), new Filter("Pernr", FilterOperator.Contains, sFilterValue)],
				and: false
			})];
			return aFilters;
		},

		onEmployeeTableChange: function (oEvent) {
			var oSelectedItem = oEvent.getSource().getSelectedItem();
			if (oSelectedItem) {
				this.getModel("appView").setProperty("/bEmpDialogAcceptButton", true);
			}
		},

		onEmployeeSelect: function (oEvent) {
			var oData = this.byId("employeeDialogTable").getSelectedItem().getBindingContext().getObject();
			this.byId("table").getBinding("items").filter([new Filter("Pernr", "EQ", oData.Pernr)]);
			this.byId("table").getBinding("items").resume();
			this.getModel("appView").setProperty("/selectedPernr", oData.Pernr);
			this.openCloseDialog(oEvent);
		}

	});
});