sap.ui.define([
	"./BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"../model/formatter"
], function (BaseController, JSONModel, MessageToast, MessageBox, formatter) {
	"use strict";

	return BaseController.extend("ZHCM_XSSVTV.PowerOfAttorney.controller.Object", {

		formatter: formatter,

		onInit: function () {
			this.getRouter().getRoute("object").attachPatternMatched(this._onObjectMatched, this);
		},

		_onObjectMatched: function (oEvent) {
			var oKeys = this.oKeys = oEvent.getParameter("arguments")['?Keys'],
				i18n = this.getResourceBundle(),
				oAppModel = this.getModel("appView"),
				sModeText = i18n.getText(oKeys.Mode),
				oModel = this.getModel();
			this.getView().unbindElement();
			oAppModel.setProperty("/objMode", sModeText);
			oAppModel.setProperty("/nowDate", new Date());
			oAppModel.setProperty("/selectedPernr", oKeys.Pernr);
			oAppModel.setProperty("/orgUnitShort", "");
			oAppModel.setProperty("/bObjChange", false);
			oAppModel.setProperty("/bIsCreate", false);
			oModel.metadataLoaded(true).then(function () {
				if (oKeys.Mode === "display") {
					var sObjectPath = oModel.createKey("/PowerOfAttorneyRequestSet", {
						Orgeh: oKeys.Orgeh,
						Pernr: oKeys.Pernr,
						Seqnr: oKeys.Seqnr,
						Sprps: oKeys.Sprps,
						Subty: oKeys.Subty,
						PoaType: oKeys.PoaType,
						ValidFrom: oKeys.ValidFrom,
						ValidTo: oKeys.ValidTo
					});
					this._bindView(sObjectPath);
				} else if (oKeys.Mode === "create") {
					var oProps = {
						Pernr: oKeys.Pernr
					};
					this._createContext(oProps, "/PowerOfAttorneyRequestSet");
					oAppModel.setProperty("/bIsCreate", true);
					oAppModel.setProperty("/bObjChange", true);
					oAppModel.setProperty("/objBusy", false);
				}
			}.bind(this));
		},

		_createContext: function (oProps, sPath) {
			var oModel = this.getModel(),
				oContext = oModel.createEntry(sPath, {
					properties: oProps
				});
			this.getView().setBindingContext(oContext);
		},

		_bindView: function (sObjectPath) {
			var oAppView = this.getModel("appView"),
				oDataModel = this.getModel();
			this.getView().bindElement({
				path: sObjectPath,
				events: {
					change: this._onBindingChange.bind(this),
					dataRequested: function () {
						oDataModel.metadataLoaded().then(function () {
							oAppView.setProperty("/objBusy", true);
						});
					},
					dataReceived: function () {
						oAppView.setProperty("/objBusy", false);
					}
				}
			});
		},

		_onBindingChange: function () {
			var oAppModel = this.getModel("appView");
			// 	oView = this.getView(),
			// 	oElementBinding = oView.getElementBinding();
			// // No data for the binding
			// if (!oElementBinding.getBoundContext()) {
			// 	this.getRouter().getTargets().display("objectNotFound");
			// 	return;
			// }
			if (oAppModel.getProperty("/bEmpListLoaded")) {
				this.onEmpChange(); // call onEmpChange if the list loaded each time the pernr changed
			}
			oAppModel.setProperty("/objBusy", false);
		},

		onChangeSave: function (oEvent) {
			var oAppModel = this.getModel("appView"),
				oButton = oEvent ? oEvent.getSource() : this.byId("changeButton"),
				i18n = this.getResourceBundle(),
				bEnabled = oAppModel.getProperty("/bObjChange"),
				sSaveText = bEnabled ? i18n.getText("changePOA") : i18n.getText("savePOA");
			if (bEnabled && oEvent) {
				if (this.checkLines()) {
					var oBinding = this.getView().getBindingContext(),
						sPath = oBinding.getPath();
					oAppModel.setProperty("/objBusy", true);
					this.getModel().submitChanges(sPath, {
						success: function () {
							MessageToast.show(i18n.getText("saveSuccessful"), {
								duration: 1000,
								onClose: function () {
									this.goBack();
								}.bind(this)
							});
							oAppModel.setProperty("/objBusy", false);
						},
						error: function () {
							oAppModel.setProperty("/objBusy", false);
						}
					});
				} else {
					MessageToast.show(i18n.getText("pleaseFillLine"));
					return true;
				}
			}
			oAppModel.setProperty("/bObjChange", !bEnabled);
			oButton.setText(sSaveText);
		},

		checkLines: function () {
			var bChecked = true,
				aRows = this.byId("table").getItems();
			aRows.forEach(function (oRow) {
				var aCells = oRow.getCells(),
					bRowChecked = true,
					aFilledValues = [],
					aEmptyCellsNums = [];
				aCells.pop(); // remove delete button cell
				aCells.forEach(function (oCell, iNum) {
					var sValue = iNum === 1 ? parseFloat(oCell.getValue()) : oCell.getSelectedKey();
					if (sValue) {
						aFilledValues.push(sValue);
					} else {
						aEmptyCellsNums.push(iNum);
					}
				});
				if ([1, 2].indexOf(aFilledValues.length) > -1) {
					bRowChecked = false; // one for row
					bChecked = false; // this one is for whole table
				}
				aCells.forEach(function (oCell, iNum) {
					var sValueState = !bRowChecked && aEmptyCellsNums.indexOf(iNum) > -1 ? "Error" : "None";
					oCell.setValueState(sValueState);
				});
			});
			return bChecked;
		},

		onCancel: function () {
			this.onChangeSave();
		},

		onEmpChange: function () {
			var oItem = this.byId("empInput").getSuggestionItemByKey(this.oKeys.Pernr),
				oItemData = oItem.getBindingContext().getObject(),
				oAppModel = this.getModel("appView");
			this.byId("orgUnitText").setValue(oItemData.OrgunitShort);
			this.byId("orgUnit").setValue(oItemData.Orgunit);
			oAppModel.setProperty("/bEmpListLoaded", true);
		},

		onRevoke: function () {
			var sPath = this.getView().getBindingContext().getPath(),
				oAppModel = this.getModel("appView"),
				i18n = this.getResourceBundle(),
				sRevokeText = i18n.getText("revokePOA");
			MessageBox.warning("Are you sure want to revoke?", {
				actions: [sRevokeText, MessageBox.Action.CANCEL],
				emphasizedAction: sRevokeText,
				onClose: function (sAction) {
					if (sAction === sRevokeText) {
						oAppModel.setProperty("/objBusy", true);
						this.getModel().remove(sPath, {
							success: function () {
								MessageToast.show(i18n.getText("revokeSuccessful"), {
									duration: 1000,
									onClose: function () {
										this.goBack();
									}.bind(this)
								});
								oAppModel.setProperty("/objBusy", false);
							}.bind(this),
							error: function () {
								oAppModel.setProperty("/objBusy", false);
							}
						});
					}
				}.bind(this)
			});
		},

		onCreate: function () {
			var oAppModel = this.getModel("appView"),
				i18n = this.getResourceBundle();
			if (this.checkLines()) {
				if (this.checkHeader()) {
					oAppModel.setProperty("/objBusy", true);
					this.getModel().submitChanges({
						success: function () {
							MessageToast.show(i18n.getText("createSuccessful"), {
								duration: 1000,
								onClose: function () {
									this.goBack();
								}.bind(this)
							});
							oAppModel.setProperty("/objBusy", false);
						},
						error: function () {
							oAppModel.setProperty("/objBusy", false);
						}
					});
				} else {
					MessageToast.show(i18n.getText("pleaseFillHeader"));
				}
			} else {
				MessageToast.show(i18n.getText("pleaseFillLine"));
			}
		},

		checkHeader: function () {
			var bChecked = false,
				oView = this.getView(),
				oData = oView.getBindingContext().getObject(),
				aCheckFields = ["PoaType", "ValidFrom", "CompanyCode"],
				oAppModel = this.getModel("appView");
			aCheckFields.forEach(function (sField) {
				var sValueState = oData[sField] ? "None" : "Error";
				oAppModel.setProperty("/states/" + sField, sValueState);
			});
			if (oData.PoaType && oData.ValidFrom && oData.CompanyCode) {
				bChecked = true;
			}
			return bChecked;
		},

		onDeleteRow: function (oEvent) {
			var oItemCells = oEvent.getSource().getParent().getCells();
			oItemCells[0].setSelectedKey("").setValueState("None"); // rep frame	
			oItemCells[1].setValue("0").setValueState("None"); // value limit
			oItemCells[2].setSelectedKey("").setValueState("None"); // rep type
		},

		goBack: function () {
			var oBus = this.getOwnerComponent().getEventBus();
			oBus.publish("crudChannel", "refreshTable");
			this.onNavBack();
		}

	});

});