import { create } from 'zustand';
import { produce } from 'immer';

const INITIAL_WORKFLOWS = [
    {
        "id": "API.AUTHORIZATION",
        "description": "Authorize Transaction",
        "initialStep": "step0",
        "output": {
            "CARD": "$auth.cardnumber.masked",
            "BRAND": "$brand",
            "PROCESS_CODE": "$p3",
            "AMOUNT": "$p4",
            "TRANSACTION_ID": "$p11",
            "TRANSACTION_DATE": "$p12",
            "ADQUIRENTE": "$p32",
            "AUTHORIZATION_CODE": "$p38",
            "ACTION_CODE": "$p39",
            "ACTION_DESCRIPTION": "$action.description",
            "CURRENCY": "$p49",
            "TERMINAL": "$p41",
            "MERCHANT": "$p42",
            "TRACE_NUMBER": "$SEQUENCE_NEXT",
            "STATUS": "$auth.status",
            "INSTALLMENTS_INFO": "$p62.12",
            "INSTALLMENTS_NO_INTEREST": "$p62.13",
            "ID_UNICO": "$p62.06",
            "ID_RESOLUTOR": "$p62.07",
            "QUOTA_NUMBER": "$p62.12.quotas",
            "QUOTA_AMOUNT": "$p62.12.importe",
            "QUOTA_DEFERRED": "$p62.12.diferido",
            "QUOTA_NI_PROGRAM": "$p62.13.programa",
            "QUOTA_NI_TYPE": "$p62.13.tipo",
            "QUOTA_NI_AMOUNT": "$p62.13.importe",
            "QUOTA_NI_DISCOUNT": "$p62.13.descuento",
            "QUOTA_NI_MESSAGE": "$p62.13.message",
            "ECI": "$eci",
            "ECI_DESCRIPTION": "$eci.description",
            "ICC_RELATED_DATA": "$p55",
            "COUNTABLE": "$countable",
            "FAST_PAYMENT": "$fastPayment",
            "SPONSORED_ID": "$sponsoredMerchantId",
            "SPONSORED_NAME": "$sponsoredMerchantName",
            "SPONSORED_ADDRESS": "$sponsoredMerchantAddress",
            "SPONSORED_PHONE": "$sponsoredMerchantPhoneNumber",
            "SPONSORED_MCCI": "$sponsoredMerchantMCCI",
            "MERCHANT_NAME": "$merchantName",
            "ACQUIRER": "$acquirer",
            "ACQUIRER_MERCHANT_ID": "$acquirerMerchantId",
            "RELOAD_KEYS": "$reloadKeys",
            "RELOAD_PARAMS": "$reloadParams",
            "ROW_IDENTIFIER": "$ROW_IDENTIFIER",
            "CARD_TOKEN_ID": "$CARD_TOKEN_RESULT",
            "CARD_EXPIRATION_MONTH": "$expirationMonth",
            "CARD_EXPIRATION_YEAR": "$expirationYear",
            "PAYMENT_GATEWAY_ID": "$paymentGatewayId",
            "RECHARGE_RESPONSE": "$rechargeResponse"
        },
        "paths": {
            "Sequence": "regexp:^provider.ecommerce.mysql-ear-.*(.SequenceTask)",
            "Auth": "regexp:^provider.stratus.periferia57-ear-.*(.AuthorizationTask)",
            "AuthMc": "regexp:^provider.stratus.procesosMc-ear-.*(.AuthorizeMcTask)",
            "PurchaseValid": "regexp:^provider.ecommerce.mysql-ear-.*(.PurchaseNumberExistsTask)",
            "MerchantValid": "regexp:^provider.ecommerce.mysql-ear-.*(.ConfigurationTask)",
            "SMS": "regexp:^provider.infobip-ear-.*(.SendSmsTask)",
            "Backoffice": "regexp:^provider.ecommerce.mysql-ear-.*(.BackofficeAddTask)",
            "Queue": "regexp:^provider.activemq-ear-.*(WriteQueueTask)",
            "MerchantRules": "regexp:^provider.ecommerce.mysql-ear-.*(.MerchantRuleExecutorTask)",
            "TransactionToken": "regexp:^provider.ecommerce.mysql-ear-.*(.QueryTransactionTokenTask)",
            "AuthVnECommerce": "regexp:^provider.ecommerce.authorization-ear-.*(.AuthorizeEcommerceNiubizTask)",
            "AuthIzzyECommerce": "regexp:^provider.ecommerce.authorization-ear-.*(.AuthorizeIzzyPayTask)",
            "AuthEGlobalECommerce": "regexp:^provider.stratus.eglobal-ear-.*(.AuthorizationEGlobalTask)",
            "RetrieveCardToken": "regexp:^provider.tokenization-ear-.*(.RetrieveCardTask)",
            "StoreCardToken": "regexp:^provider.tokenization-ear-.*(.StoreCardTask)",
            "RechargePayment": "regexp:^provider.recharge.payment-ear-.*(.RechargePaymentTask)",
            "PaySafeQuery": "regexp:^provider.paysafe-ear-.*(.QueryPaySafeTask)",
            "AuthPaySafe": "regexp:^provider.paysafe-ear-.*(.AuthorizationPaySafeTask)",
            "RedsysLoad": "regexp:^provider-omnipagos-openpay-ear-.*(.LoadOperationRedsysTask)",
            "VoidEglobal": "regexp:^provider.stratus.eglobal-ear-.*(.VoidEGlobalTask)"
        },
        "properties": {},
        "requiredParams": [
            "merchantId",
            "terminalId",
            "channelType",
            "amount",
            "currencyId",
            "purchaseNumber",
            "captureType"
        ],
        "steps": {
            "step0": {
                "id": "step0",
                "name": "isTransactionToken",
                "type": "gateway",
                "first": true,
                "end": false,
                "input": {
                    "isTransactionToken": "$isTransactionToken"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No Transaction Token",
                        "parameter": "$isTransactionToken",
                        "operator": "equals",
                        "value": "0",
                        "next": "step1",
                        "isdefault": true
                    },
                    {
                        "name": "Transaction Token",
                        "parameter": "$isTransactionToken",
                        "operator": "equals",
                        "value": "1",
                        "next": "step0b",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 12,
                    "y": 38.666666666666664
                }
            },
            "step0b": {
                "id": "0b",
                "name": "retrieveTransactionToken",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step1",
                "onfail": "END",
                "compensate": null,
                "source": "TransactionToken",
                "input": {
                    "tokenexEndpoint": "$tokenexEndpoint",
                    "tokenexApiKey": "$tokenexApiKey",
                    "tokenexVaultId": "$tokenexVaultId",
                    "AMOUNT": "$amount",
                    "TRX_TOKEN": "$transactionToken",
                    "merchantId": "$merchantId",
                    "channel": "$channel.original",
                    "clientIp": "$clientIp",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "useIndividualParams": "1"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 368,
                    "y": 25.333333333333332
                }
            },
            "step1": {
                "id": "1",
                "name": "IsMerchantActive",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step2",
                "onfail": "END",
                "compensate": null,
                "source": "MerchantValid",
                "input": {
                    "merchantId": "$merchantId",
                    "terminalId": "$terminalId",
                    "brand": "$brand",
                    "currencyId": "$currencyId"
                },
                "properties": {},
                "conditions": [],
                "output": {
                    "alias": {
                        "task.configuration.message": "isMerchantActiveMessage"
                    }
                },
                "layout": {
                    "x": 724,
                    "y": 38.666666666666664
                }
            },
            "step2": {
                "id": "step2",
                "name": "MerchantValid",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "isMerchantActive": "$isMerchantActive"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No Valid",
                        "parameter": "$isMerchantActive",
                        "operator": "equals",
                        "value": "false",
                        "onfail": "END",
                        "next": "",
                        "compensate": "",
                        "isdefault": true,
                        "end": true,
                        "properties": {
                            "generic.error.code": "404",
                            "generic.error.message": "Configuracion de comercio no valida",
                            "p39": "404",
                            "auth.status": "DENIED",
                            "action.description": "Operacion Denegada. Configuracion de comercio no valida"
                        }
                    },
                    {
                        "name": "Valid",
                        "parameter": "$isMerchantActive",
                        "operator": "equals",
                        "value": "true",
                        "next": "step3",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 1080,
                    "y": 38.666666666666664
                }
            },
            "step3": {
                "id": "3",
                "name": "IsPurchaseValid",
                "type": "task",
                "first": false,
                "end": false,
                "next": "rule01",
                "onfail": "END",
                "compensate": null,
                "source": "PurchaseValid",
                "input": {
                    "merchantId": "$merchantId",
                    "terminalId": "$terminalId",
                    "purchaseNumber": "$purchaseNumber",
                    "channel": "$channel.original"
                },
                "properties": {},
                "conditions": [],
                "output": {
                    "alias": {
                        "RESULT": "isPurchaseValid"
                    }
                },
                "layout": {
                    "x": 1436,
                    "y": 38.666666666666664
                }
            },
            "rule01": {
                "id": "rule01",
                "name": "retrieveCardToken",
                "type": "task",
                "first": false,
                "end": false,
                "next": "rule02",
                "onfail": "CONTINUE",
                "compensate": null,
                "source": "RetrieveCardToken",
                "input": {
                    "tokenexEndpoint": "$tokenexEndpoint",
                    "tokenexApiKey": "$tokenexApiKey",
                    "tokenexVaultId": "$tokenexVaultId",
                    "cardTokenId": "$cardTokenId"
                },
                "properties": {},
                "conditions": [],
                "output": {
                    "alias": {
                        "CARD_DETOKEN_RESULT": "cardNumber",
                        "acquirer": "acquirerCardToken"
                    }
                },
                "layout": {
                    "x": 1792,
                    "y": 38.666666666666664
                }
            },
            "rule02": {
                "id": "rule02",
                "name": "MerchantRules",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step4",
                "onfail": "END",
                "compensate": null,
                "source": "MerchantRules",
                "input": {
                    "merchantId": "$merchantId",
                    "terminalId": "$terminalId",
                    "purchaseNumber": "$purchaseNumber",
                    "channel": "$channel.original",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "brand": "$brand",
                    "acquirer": "$acquirer",
                    "currencyId": "$currencyId",
                    "countable": "$countable",
                    "captureType": "$captureType",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "qrEnabled": "$qrEnabled",
                    "fastPayment": "$fastPayment"
                },
                "properties": {},
                "conditions": [],
                "output": {},
                "layout": {
                    "x": 2148,
                    "y": 38.666666666666664
                }
            },
            "step4": {
                "id": "step4",
                "name": "PurchaseValid",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "isPurchaseValid": "$isPurchaseValid"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No Valid",
                        "parameter": "$isPurchaseValid",
                        "operator": "equals",
                        "value": "true",
                        "onfail": "END",
                        "next": "",
                        "compensate": "",
                        "isdefault": true,
                        "end": true,
                        "properties": {
                            "generic.error.code": "300",
                            "generic.error.message": "Operacion Denegada. Numero de pedido del comercio duplicado",
                            "p39": "300",
                            "auth.status": "DENIED",
                            "action.description": "Operacion Denegada. Numero de pedido del comercio duplicado"
                        }
                    },
                    {
                        "name": "Valid",
                        "parameter": "$isPurchaseValid",
                        "operator": "equals",
                        "value": "false",
                        "next": "step5",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 2504,
                    "y": 38.666666666666664
                }
            },
            "step5": {
                "id": "5",
                "name": "Sequence",
                "type": "task",
                "first": false,
                "end": false,
                "next": "selectProcesor",
                "onfail": "END",
                "compensate": null,
                "source": "Sequence",
                "input": {
                    "SequenceName": "AUTH.SEQ"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 2860,
                    "y": 38.666666666666664
                }
            },
            "selectProcesor": {
                "id": "opt001",
                "name": "SelectProcessor",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "acquirer": "$acquirer"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "VisaNet",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "visanet",
                        "next": "step6a",
                        "isdefault": false
                    },
                    {
                        "name": "Procesos MC",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "procesos",
                        "next": "step6b",
                        "isdefault": false
                    },
                    {
                        "name": "VisaNet eCommerce",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "visanet-ecommerce",
                        "next": "step6c",
                        "isdefault": false
                    },
                    {
                        "name": "IzzyPay eCommerce",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "izzypay",
                        "next": "step6d",
                        "isdefault": false
                    },
                    {
                        "name": "Validate PaySafe",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "eglobal",
                        "next": "step6e1",
                        "isdefault": false
                    },
                    {
                        "name": "No Acquirer",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "",
                        "next": "",
                        "isdefault": true,
                        "end": true,
                        "properties": {
                            "generic.error.code": "404",
                            "generic.error.message": "Card acquirer not found"
                        }
                    }
                ],
                "layout": {
                    "x": 3216,
                    "y": 38.666666666666664
                }
            },
            "step6a": {
                "id": "6a",
                "name": "Authorize",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step7",
                "onfail": "COMPENSATE",
                "compensate": "step11",
                "source": "Auth",
                "input": {
                    "merchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "channelType": "$channelType",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "fastPayment": "$fastPayment",
                    "counter": "$SEQUENCE_NEXT",
                    "captureType": "$captureType",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequenceNumber": "$sequenceNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "eci": "$eci",
                    "xid": "$xid",
                    "cavv": "$cavv",
                    "pinBlock": "$pinBlock",
                    "dukpt": "$dukpt",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "quota": "$quota",
                    "quotaAmount": "$quotaAmount",
                    "quotaDiferido": "$quotaDiferido",
                    "terminalAttended": "$terminalAttended",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "network": "$network",
                    "groupDate": "$groupDate",
                    "qrEnabled": "$qrEnabled"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 5708,
                    "y": 12
                }
            },
            "step6b": {
                "id": "6b",
                "name": "Authorize MC",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step7",
                "onfail": "COMPENSATE",
                "compensate": "step11",
                "source": "AuthMc",
                "input": {
                    "merchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "merchantName": "$merchantName",
                    "channelType": "$channelType",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "fastPayment": "$fastPayment",
                    "counter": "$SEQUENCE_NEXT",
                    "captureType": "$captureType",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequenceNumber": "$sequenceNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "eci": "$eci",
                    "xid": "$xid",
                    "cavv": "$cavv",
                    "pinBlock": "$pinBlock",
                    "dukpt": "$dukpt",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "quota": "$quota",
                    "quotaAmount": "$quotaAmount",
                    "quotaDiferido": "$quotaDiferido",
                    "terminalAttended": "$terminalAttended",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "network": "$network",
                    "groupDate": "$groupDate",
                    "qrEnabled": "$qrEnabled"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 5708,
                    "y": 172
                }
            },
            "step6c": {
                "id": "6c",
                "name": "Authorize VisaNet eCommerce",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step7",
                "onfail": "COMPENSATE",
                "compensate": "step11",
                "source": "AuthVnECommerce",
                "input": {
                    "visanetSecurityUser": "$visanetSecurityUser",
                    "transactionToken": "$transactionToken",
                    "merchantId": "$merchantId",
                    "acquirerMerchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "channelType": "$channelType",
                    "channel": "$channel.original",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "fastPayment": "$fastPayment",
                    "counter": "$SEQUENCE_NEXT",
                    "captureType": "$captureType",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequenceNumber": "$sequenceNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "eci": "$eci",
                    "xid": "$xid",
                    "cavv": "$cavv",
                    "pinBlock": "$pinBlock",
                    "dukpt": "$dukpt",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "quota": "$quota",
                    "quotaAmount": "$quotaAmount",
                    "quotaDiferido": "$quotaDiferido",
                    "terminalAttended": "$terminalAttended",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "network": "$network",
                    "groupDate": "$groupDate",
                    "qrEnabled": "$qrEnabled",
                    "firstName": "$firstName",
                    "lastName": "$lastName",
                    "email": "$email",
                    "clientIp": "$clientIp",
                    "deviceFingerPrint": "$deviceFingerPrint",
                    "city": "$city",
                    "country": "$country",
                    "mdds": "$mdds",
                    "skipAntifraud": "$skipAntifraud"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 5708,
                    "y": 332
                }
            },
            "step6d": {
                "id": "6d",
                "name": "Authorize IzzyPay eCommerce",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step7",
                "onfail": "COMPENSATE",
                "compensate": "step11",
                "source": "AuthIzzyECommerce",
                "input": {
                    "izzyPaySecurityUser": "$izzyPaySecurityUser",
                    "transactionToken": "$transactionToken",
                    "merchantId": "$merchantId",
                    "acquirerMerchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "channelType": "$channelType",
                    "channel": "$channel.original",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "userAgent": "$userAgent",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "fastPayment": "$fastPayment",
                    "counter": "$SEQUENCE_NEXT",
                    "captureType": "$captureType",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequenceNumber": "$sequenceNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "eci": "$eci",
                    "xid": "$xid",
                    "cavv": "$cavv",
                    "pinBlock": "$pinBlock",
                    "dukpt": "$dukpt",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "quota": "$quota",
                    "quotaAmount": "$quotaAmount",
                    "quotaDiferido": "$quotaDiferido",
                    "terminalAttended": "$terminalAttended",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "network": "$network",
                    "groupDate": "$groupDate",
                    "qrEnabled": "$qrEnabled",
                    "firstName": "$firstName",
                    "lastName": "$lastName",
                    "email": "$email",
                    "clientIp": "$clientIp",
                    "deviceFingerPrint": "$deviceFingerPrint",
                    "city": "$city",
                    "country": "$country",
                    "mdds": "$mdds"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 5708,
                    "y": 660.6666666666666
                }
            },
            "step6e1": {
                "id": "step6e1",
                "name": "PaySafe",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "qrPaysafe": "$qrPaysafe"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "PaySafeFlow",
                        "parameter": "$qrPaysafe",
                        "operator": "equals",
                        "value": "1",
                        "next": "step6e2",
                        "isdefault": false
                    },
                    {
                        "name": "eGlobal eCommerce",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "0",
                        "next": "step6e",
                        "isdefault": true
                    }
                ],
                "layout": {
                    "x": 3572,
                    "y": 567.3333333333333
                }
            },
            "step6e2": {
                "id": "6e2",
                "name": "Query PaySafe",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step6e",
                "onfail": "COMPENSATE",
                "compensate": "step11",
                "source": "PaySafeQuery",
                "input": {
                    "orderNumber": "$qrOrderNumber"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 3928,
                    "y": 554
                }
            },
            "step6e": {
                "id": "6e",
                "name": "Authorize eGlobal eCommerce",
                "type": "task",
                "first": false,
                "end": false,
                "next": "stepRedsysGatewayCheck",
                "onfail": "CONTINUE",
                "compensate": "step11",
                "source": "AuthEGlobalECommerce",
                "input": {
                    "merchantId": "$merchantId",
                    "acquirerMerchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "channelType": "$channelType",
                    "channel": "$channel.original",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "fastPayment": "$fastPayment",
                    "counter": "$SEQUENCE_NEXT",
                    "captureType": "$captureType",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequenceNumber": "$sequenceNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "eci": "$eci",
                    "xid": "$xid",
                    "cavv": "$cavv",
                    "pinBlock": "$pinBlock",
                    "dukpt": "$dukpt",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "quota": "$quota",
                    "quotaAmount": "$quotaAmount",
                    "quotaDiferido": "$quotaDiferido",
                    "terminalAttended": "$terminalAttended",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "network": "$network",
                    "groupDate": "$groupDate",
                    "qrEnabled": "$qrEnabled",
                    "firstName": "$firstName",
                    "lastName": "$lastName",
                    "email": "$email",
                    "clientIp": "$clientIp",
                    "deviceFingerPrint": "$deviceFingerPrint",
                    "city": "$city",
                    "country": "$country",
                    "mdds": "$mdds",
                    "skipAntifraud": "$skipAntifraud",
                    "qrId": "$qrId",
                    "qrVendor": "$qrVendor",
                    "orderNumber": "$qrOrderNumber",
                    "dateCpi": "$dateCpi",
                    "documentsDetails": "$documentsDetails",
                    "qrPosId": "$qrPosId",
                    "qrPaysafe": "$qrPaysafe",
                    "cryptoOwner": "$cryptoOwner"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 4284,
                    "y": 554
                }
            },
            "stepRedsysCheck": {
                "id": "stepRedsysCheck",
                "name": "Check Redsys Execution",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "qrOrigin": "$qr.origin"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "Is Pinpad",
                        "parameter": "$qrOrigin",
                        "operator": "equals",
                        "value": "pinpad",
                        "next": "stepRedsysGatewayCheck",
                        "isdefault": false
                    },
                    {
                        "name": "Default Continue",
                        "parameter": "$qrOrigin",
                        "operator": "equals",
                        "next": "step6e3",
                        "isdefault": true
                    }
                ],
                "layout": {
                    "x": 4284,
                    "y": 394
                }
            },
            "stepRedsysGatewayCheck": {
                "id": "stepRedsysGatewayCheck",
                "name": "Check QR ID Existence",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "qrId": "$qrId"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No QR ID",
                        "parameter": "$qrId",
                        "operator": "equals",
                        "next": "step6e3",
                        "isdefault": true
                    },
                    {
                        "name": "Has Qr ID",
                        "parameter": "$qrId",
                        "operator": "notequal",
                        "value": "",
                        "next": "stepRedsysLoad",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 4640,
                    "y": 527.3333333333333
                }
            },
            "stepRedsysLoad": {
                "id": "redsys01",
                "name": "Load Operation Redsys",
                "type": "task",
                "first": false,
                "end": false,
                "source": "RedsysLoad",
                "next": "step6e3",
                "onfail": "COMPENSATE",
                "compensate": "stepCheckVoidNeeded",
                "input": {
                    "merchantId": "$merchantId",
                    "terminalId": "$terminalId",
                    "serialNumber": "$serialNumber",
                    "authorizedAmount": "$p4",
                    "authorizationCode": "$p38",
                    "status": "$auth.status",
                    "authorizationDate": "$p12",
                    "cardNumber": "$cardNumber",
                    "brand": "$brand",
                    "currency": "$currencyId",
                    "qrId": "$qrId",
                    "traceNumber": "$SEQUENCE_NEXT",
                    "correlationId": "$X-Correlation-Id",
                    "timeout": "$redsys.load-operation.timeout"
                },
                "output": {
                    "alias": {
                        "responseCode": "redsysResult"
                    }
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 4996,
                    "y": 748.3333333333333
                }
            },
            "stepCheckVoidNeeded": {
                "id": "stepCheckVoidNeeded",
                "name": "Check Void Necessity",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "authStatus": "$auth.status"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "Auth was Denied - No Void Needed",
                        "parameter": "$authStatus",
                        "operator": "equals",
                        "value": "DENIED",
                        "next": "step11",
                        "isdefault": false
                    },
                    {
                        "name": "Auth was Approved - Execute Void",
                        "parameter": "$authStatus",
                        "operator": "equals",
                        "next": "stepVoid01",
                        "isdefault": true
                    }
                ],
                "layout": {
                    "x": 5640,
                    "y": 1060
                }
            },
            "stepVoid01": {
                "id": "void01",
                "name": "Void Redsys Fail - Attempt 1",
                "type": "task",
                "first": false,
                "end": false,
                "source": "VoidEglobal",
                "next": "stepDenyRedsys",
                "onfail": "COMPENSATE",
                "compensate": "stepVoid02",
                "input": {
                    "originalTrace": "$SEQUENCE_NEXT",
                    "originalDateTime": "$p12",
                    "merchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "authorizationId": "$p62.06",
                    "amount": "$amount",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "counter": "$SECOND_SEQUENCE",
                    "captureType": "$captureType",
                    "channelType": "$channelType",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequentialCardNumber": "$sequentialCardNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "tags": "$tags",
                    "network": "$network"
                },
                "output": {
                    "alias": {
                        "responseCode": "voidResult01"
                    }
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 6064,
                    "y": 799.3333333333333
                }
            },
            "stepVoid02": {
                "id": "void02",
                "name": "Void Redsys Fail - Attempt 2",
                "type": "task",
                "first": false,
                "end": false,
                "source": "VoidEglobal",
                "next": "stepDenyRedsys",
                "onfail": "COMPENSATE",
                "compensate": "stepVoid03",
                "input": {
                    "originalTrace": "$SEQUENCE_NEXT",
                    "originalDateTime": "$p12",
                    "merchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "authorizationId": "$p62.06",
                    "amount": "$amount",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "counter": "$SECOND_SEQUENCE",
                    "captureType": "$captureType",
                    "channelType": "$channelType",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequentialCardNumber": "$sequentialCardNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "tags": "$tags",
                    "network": "$network"
                },
                "output": {
                    "alias": {
                        "responseCode": "voidResult02"
                    }
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 6420,
                    "y": 850.3333333333331
                }
            },
            "stepVoid03": {
                "id": "void03",
                "name": "Void Redsys Fail - Attempt 3",
                "type": "task",
                "first": false,
                "end": false,
                "source": "VoidEglobal",
                "next": "stepDenyRedsys",
                "onfail": "COMPENSATE",
                "compensate": "stepDenyRedsys",
                "input": {
                    "originalTrace": "$SEQUENCE_NEXT",
                    "originalDateTime": "$p12",
                    "merchantId": "$acquirerMerchantId",
                    "terminalId": "$acquirerTerminalId",
                    "authorizationId": "$p62.06",
                    "amount": "$amount",
                    "currencyId": "$currencyId",
                    "purchaseNumber": "$purchaseNumber",
                    "counter": "$SECOND_SEQUENCE",
                    "captureType": "$captureType",
                    "channelType": "$channelType",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "cardNumber": "$cardNumber",
                    "cardNumberEnc": "$cardNumberEnc",
                    "track2": "$track2",
                    "track2Enc": "$track2Enc",
                    "icc": "$icc",
                    "iccEnc": "$iccEnc",
                    "expirationYearMonth": "$expirationYearMonth",
                    "cvv2": "$cvv2",
                    "sequentialCardNumber": "$sequentialCardNumber",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "visaCheckout": "$visaCheckout",
                    "registerFrequent": "$registerFrequent",
                    "useFrequent": "$useFrequent",
                    "keyIssuerId": "$keyIssuerId",
                    "serialNumber": "$serialNumber",
                    "tags": "$tags",
                    "network": "$network"
                },
                "output": {
                    "alias": {
                        "responseCode": "voidResult03"
                    }
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 6840,
                    "y": 940
                }
            },
            "stepDenyRedsys": {
                "id": "denyRedsys",
                "name": "Deny Operation Redsys Fail",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {},
                "properties": {
                    "auth.status": "DENIED",
                    "p39": "909",
                    "action.description": "Operacion Denegada. Error en carga a Redsys.",
                    "generic.error.code": "909",
                    "generic.error.message": "Error al registrar operacion en Redsys"
                },
                "conditions": [
                    {
                        "name": "Always Deny",
                        "parameter": "1",
                        "operator": "equals",
                        "value": "1",
                        "next": "step11",
                        "isdefault": true
                    }
                ],
                "layout": {
                    "x": 7300,
                    "y": 780
                }
            },
            "step6e3": {
                "id": "step6e3",
                "name": "AuthPaySafe",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "qrPaysafe": "$qrPaysafe"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "PaySafeFlow",
                        "parameter": "$qrPaysafe",
                        "operator": "equals",
                        "value": "1",
                        "next": "step6e4",
                        "isdefault": false
                    },
                    {
                        "name": "Flow isRememberCard",
                        "parameter": "$acquirer",
                        "operator": "equals",
                        "value": "0",
                        "next": "step7",
                        "isdefault": true
                    }
                ],
                "layout": {
                    "x": 5352,
                    "y": 514
                }
            },
            "step6e4": {
                "id": "6e4",
                "name": "Auth  PaySafe",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step7",
                "onfail": "CONTINUE",
                "compensate": "",
                "source": "AuthPaySafe",
                "input": {
                    "orderNumber": "$qrOrderNumber",
                    "dateCpi": "$dateCpi",
                    "documentsDetails": "$documentsDetails"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 5708,
                    "y": 500.66666666666663
                }
            },
            "step7": {
                "id": "step7",
                "name": "isRememberCard",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "rememberCard": "$rememberCard"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No Remember",
                        "parameter": "$rememberCard",
                        "operator": "equals",
                        "value": "0",
                        "onfail": "CONTINUE",
                        "next": "step9",
                        "compensate": "",
                        "isdefault": true,
                        "end": false,
                        "properties": {}
                    },
                    {
                        "name": "Remember",
                        "parameter": "$rememberCard",
                        "operator": "equals",
                        "onfail": "CONTINUE",
                        "value": "1",
                        "next": "step8",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 6064,
                    "y": 494.9523809523809
                }
            },
            "step8": {
                "id": "step8",
                "name": "StoreCardToken",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step9",
                "onfail": "CONTINUE",
                "compensate": null,
                "source": "StoreCardToken",
                "input": {
                    "tokenexEndpoint": "$tokenexEndpoint",
                    "tokenexApiKey": "$tokenexApiKey",
                    "tokenexVaultId": "$tokenexVaultId",
                    "tokenexMode": "$tokenexMode",
                    "cardNumber": "$cardNumber"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 6400,
                    "y": 420
                }
            },
            "step9": {
                "id": "step9",
                "name": "isRecharge",
                "type": "gateway",
                "first": false,
                "end": false,
                "input": {
                    "rechargeExecute": "$rechargeExecute"
                },
                "properties": {},
                "conditions": [
                    {
                        "name": "No Recharge",
                        "parameter": "$rechargeExecute",
                        "operator": "equals",
                        "value": "0",
                        "onfail": "CONTINUE",
                        "next": "step11",
                        "compensate": "",
                        "isdefault": true,
                        "end": false,
                        "properties": {}
                    },
                    {
                        "name": "Recharge",
                        "parameter": "$rechargeExecute",
                        "operator": "equals",
                        "onfail": "CONTINUE",
                        "value": "1",
                        "next": "step10",
                        "isdefault": false
                    },
                    {
                        "name": "Recharge",
                        "parameter": "$rechargeExecute",
                        "operator": "equals",
                        "onfail": "CONTINUE",
                        "value": "true",
                        "next": "step10",
                        "isdefault": false
                    }
                ],
                "layout": {
                    "x": 6940,
                    "y": 500
                }
            },
            "step10": {
                "id": "step10",
                "name": "RechargePayment",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step11",
                "onfail": "CONTINUE",
                "compensate": null,
                "source": "RechargePayment",
                "input": {
                    "rechargeEndpoint": "$rechargeEndpoint",
                    "currency": "$currencyId",
                    "amount": "$amount",
                    "customFields": "$customFields"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 7132,
                    "y": 488.2857142857142
                }
            },
            "step11": {
                "id": "11",
                "name": "Backoffice",
                "type": "task",
                "first": false,
                "end": false,
                "next": "step12",
                "onfail": "COMPENSATE",
                "compensate": "step12",
                "source": "Backoffice",
                "input": {
                    "serialNumber": "$serialNumber",
                    "track2": "$track2",
                    "cardNumber": "$cardNumber",
                    "bin": "$bin",
                    "aid": "$aid",
                    "last4Digits": "$last4digits",
                    "expirationYear": "$expirationYear",
                    "expirationMonth": "$expirationMonth",
                    "workflowId": "$ecorev3WorkflowIdentifier",
                    "merchantId": "$merchantId",
                    "merchantName": "$merchantName",
                    "businessId": "$businessId",
                    "businessName": "$businessName",
                    "businessAddress": "$businessAddress",
                    "branchId": "$branchId",
                    "terminalId": "$terminalId",
                    "acquirer": "$acquirer",
                    "acquirerMerchantId": "$acquirerMerchantId",
                    "acquirerTerminalId": "$acquirerTerminalId",
                    "acquirerOptionalId": "$acquirerOptionalId",
                    "countable": "$countable",
                    "automatic": "$automatic",
                    "channel": "$channel.original",
                    "captureType": "$captureType",
                    "unattended": "$unattended",
                    "fastPayment": "$fastPayment",
                    "qr": "$qr",
                    "brand": "$brand",
                    "cardholderName": "$cardholder",
                    "cardholderPhone": "$phone",
                    "cardholderEmail": "$email",
                    "externalId": "$externalId",
                    "purchaseNumber": "$purchaseNumber",
                    "traceNumber": "$SEQUENCE_NEXT",
                    "transactionDate": "$p12",
                    "actionCode": "$p39",
                    "resolutorId": "$p62.07",
                    "authorizationId": "$p62.06",
                    "authorizationDate": "$p12",
                    "authorizationCode": "$p38",
                    "currency": "$currencyId",
                    "orderAmount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "authorizedAmount": "$p4",
                    "installment": "$quota",
                    "installmentAmount": "$quotaAmount",
                    "installmentDeferred": "$quotaDiferido",
                    "status": "$auth.status",
                    "sponsoredMerchantId": "$sponsoredMerchantId",
                    "sponsoredMerchantName": "$sponsoredMerchantName",
                    "sponsoredMerchantAddress": "$sponsoredMerchantAddress",
                    "sponsoredMerchantPhoneNumber": "$sponsoredMerchantPhoneNumber",
                    "sponsoredMerchantMCCI": "$sponsoredMerchantMCCI",
                    "user": "$api.user",
                    "signature": "$signature",
                    "paymentGatewayId": "$paymentGatewayId",
                    "qrId": "$qrId",
                    "qrVendor": "$qrVendor",
                    "customData": "$customFields",
                    "rechargeResponse": "$rechargeResponse",
                    "transactionToken": "$transactionToken"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 7600,
                    "y": 360
                }
            },
            "step12": {
                "id": "12",
                "name": "Queue",
                "type": "task",
                "first": false,
                "end": true,
                "next": "",
                "onfail": "CONTINUE",
                "compensate": "",
                "source": "Queue",
                "input": {
                    "responseCode": "$task.Authorize.responseCode",
                    "responseMessage": "$task.Authorize.responseMessage",
                    "saleId": "$ROW_IDENTIFIER",
                    "serialNumber": "$serialNumber",
                    "workflowId": "$ecorev3WorkflowIdentifier",
                    "externalId": "$externalId",
                    "expirationMonth": "$expirationMonth",
                    "eventType": "AUTHORIZATION",
                    "terminalId": "$terminalId",
                    "merchantId": "$merchantId",
                    "acquirerMerchantId": "$acquirerMerchantId",
                    "acquirerTerminalId": "$acquirerTerminalId",
                    "channel": "$channel.original",
                    "captureType": "$captureType",
                    "fastPayment": "$fastPayment",
                    "status": "$auth.status",
                    "amount": "$amount",
                    "commission": "$commission",
                    "fee": "$fee",
                    "tip": "$tip",
                    "tax": "$tax",
                    "tags": "$tags",
                    "brand": "$brand",
                    "cardMasked": "$cardMasked",
                    "purchaseNumber": "$purchaseNumber",
                    "actionCode": "$p39",
                    "actionDescription": "$action.description",
                    "authorizationDate": "$p12",
                    "currency": "$currencyCode",
                    "traceNumber": "$SEQUENCE_NEXT",
                    "transactionId": "$p62.06",
                    "authorizationCode": "$p38",
                    "installments": "$quota",
                    "paymentGatewayId": "$paymentGatewayId",
                    "transactionToken": "$transactionToken",
                    "qrId": "$qrId",
                    "qrUUID": "$QRID",
                    "qrVendor": "$qrVendor",
                    "p56": "$p56",
                    "cryptoOwner": "$cryptoOwner"
                },
                "properties": {},
                "conditions": [],
                "layout": {
                    "x": 7844,
                    "y": 541.9220779220778
                }
            }
        }
    }
];

export const useWorkflowStore = create((set) => ({
  workflows: (() => {
    const saved = localStorage.getItem('workflows');
    return saved ? JSON.parse(saved) : INITIAL_WORKFLOWS;
  })(),
  selectedId: (() => {
    const saved = localStorage.getItem('workflows');
    const savedWorkflows = saved ? JSON.parse(saved) : INITIAL_WORKFLOWS;
    return savedWorkflows[0]?.id || INITIAL_WORKFLOWS[0].id;
  })(),
  selectedStep: null,
  rightPanelOpen: false,
  logs: [],
  viewMode: 'visual',
  showConsole: false,
  darkMode: (() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  })(),

  setSelectedId: (id) => set({ selectedId: id }),
  setSelectedStep: (stepId) => set({ selectedStep: stepId }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setShowConsole: (show) => set({ showConsole: show }),
  
  toggleDarkMode: () => set((state) => {
    const newMode = !state.darkMode;
    localStorage.setItem('darkMode', String(newMode));
    const root = window.document.documentElement;
    if (newMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    return { darkMode: newMode };
  }),

  addLog: (msg, type = 'info') => set((state) => ({
    logs: [...state.logs, { msg, type, ts: Date.now() }]
  })),

  clearLogs: () => set({ logs: [] }),

  updateWorkflow: (workflowId, newJson) => set((state) => {
    const newWorkflows = produce(state.workflows, (draft) => {
      const workflow = draft.find(w => w.id === workflowId);
      if (workflow) workflow.json = newJson;
    });
    localStorage.setItem('workflows', JSON.stringify(newWorkflows));
    return { workflows: newWorkflows };
  }),

  addStep: (type = 'task') => set((state) => {
    const workflow = state.workflows.find(w => w.id === state.selectedId);
    if (!workflow) return state;

    const id = `step_${Date.now()}`;
    const newJson = produce(workflow.json, (draft) => {
      draft.steps[id] = {
        id,
        name: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        type,
        layout: { x: 300, y: 300 },
        onfail: 'END',
        ...(type === 'gateway' || type === 'router' 
          ? { conditions: [] } 
          : { next: '', source: '', input: {} }
        )
      };
    });

    const newWorkflows = produce(state.workflows, (draft) => {
      const wf = draft.find(w => w.id === state.selectedId);
      if (wf) wf.json = newJson;
    });

    localStorage.setItem('workflows', JSON.stringify(newWorkflows));

    return {
      workflows: newWorkflows,
      selectedStep: id,
      rightPanelOpen: true,
      logs: [...state.logs, { msg: `Added new ${type} step`, type: 'success', ts: Date.now() }]
    };
  }),

  addWorkflow: () => set((state) => {
    const id = `NEW_${Date.now()}`;
    const newWorkflow = {
      id,
      name: "New Flow",
      version: "1.0",
      json: {
        id,
        description: "",
        initialStep: "",
        output: {},
        paths: {},
        properties: {},
        requiredParams: [],
        steps: {}
      }
    };
    const newWorkflows = [...state.workflows, newWorkflow];
    localStorage.setItem('workflows', JSON.stringify(newWorkflows));
    return { workflows: newWorkflows, selectedId: id };
  }),

  saveWorkflows: () => set((state) => {
    localStorage.setItem('workflows', JSON.stringify(state.workflows));
    return {
      logs: [...state.logs, { msg: 'Workflow saved successfully', type: 'success', ts: Date.now() }]
    };
  })
}));
