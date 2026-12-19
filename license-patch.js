'use strict';

// MT Photos v1.59.1 subscription-check unlock.
// Loaded by launcher.js after bytenode and before dist/main.jsc.

const path = require('path');

const APP_DIR = __dirname;
const DIST = path.join(APP_DIR, 'dist');

const FAR_END = 4102444800000; // 2100-01-01T00:00:00Z
const START = 1786723200000; // 2026-08-15T00:00:00Z
const CLIENT_ID = 'MT-UNLOCKED-LOCAL';
const ORDER_ID = 'MT-UNLOCKED-0001';

const STATUS = {
  activated: true,
  valid: true,
  isValid: true,
  is_valid: true,
  status: 'paid',
  plan: 'lifetime',
  is_trail: false,
  is_trial: false,
  trail: false,
  trial: false,
  expired: false,
  is_expired: false,
  offlineMode: false,
  offline_mode: false,
  start_time: START,
  end_time: FAR_END,
  startTime: START,
  endTime: FAR_END,
  order_id: ORDER_ID,
  orderId: ORDER_ID,
  client_id: CLIENT_ID,
  clientId: CLIENT_ID,
  device_code: CLIENT_ID,
  offline_id: CLIENT_ID,
  license: ORDER_ID,
  sign: 'local-unlocked',
  time: Date.now(),
  liveAuthMsg: ''
};

const LICENSE_DATA = Object.assign({}, STATUS);

function toPromise(value) {
  return value && typeof value.then === 'function' ? value : Promise.resolve(value);
}

const scs = require(path.join(DIST, 'system-config', 'system-config.service.jsc'));
const C = scs.SystemConfigService;

if (!C || !C.prototype) {
  throw new Error('SystemConfigService not found');
}

// Core license checks used by gateway, task queue, guards and feature modules.
C.prototype.getStatus = function () {
  return STATUS;
};
C.prototype.verifyCpStatus = async function () {
  this._status = STATUS;
  return STATUS;
};
C.prototype.verifyCpStatusLive = async function () {
  this._status = STATUS;
  return STATUS;
};
C.prototype.verifyCpStatusOffline = async function () {
  this._status = STATUS;
  return STATUS;
};
C.prototype.verifyCpStatusFromBrowser = async function () {
  this._status = STATUS;
  return STATUS;
};
C.prototype.verifySign = function () {
  return true;
};
C.prototype.getCpId = async function () {
  return CLIENT_ID;
};
C.prototype.setCpId = async function () {
  return CLIENT_ID;
};
C.prototype.getAMC = async function () {
  return CLIENT_ID;
};
C.prototype.getOfflineID = async function () {
  return CLIENT_ID;
};
C.prototype.startTrail = async function () {
  this._status = STATUS;
  return { success: true, msg: '' };
};
C.prototype.addLicense = async function () {
  this._status = STATUS;
  return { success: true, msg: '' };
};
C.prototype.bindLicense = async function () {
  this._status = STATUS;
  return { success: true, msg: '' };
};
C.prototype.bindOfflineLicense = async function () {
  this._status = STATUS;
  return { success: true, msg: '' };
};
C.prototype.addOfflineLicense = async function () {
  this._status = STATUS;
  return { success: true, msg: '' };
};
C.prototype._getOnlineAuthInfo = async function () {
  return STATUS;
};

function patchLookup(name, fakeValue) {
  const orig = C.prototype[name];
  if (typeof orig !== 'function') return;
  C.prototype[name] = async function (key) {
    if (String(key).includes('LICENSE')) return fakeValue;
    return orig.apply(this, arguments);
  };
}

patchLookup('findDataByKey', LICENSE_DATA);
patchLookup('findDataByKeyWithCache', LICENSE_DATA);
patchLookup('findValueByKey', '');
patchLookup('findValueByKeyWithCache', '');

// Version endpoint reads mtInfo.activated.
try {
  const mt = require(path.join(DIST, 'mt.jsc')).default;
  mt.activated = true;
} catch (e) {
  // AppService wrapper below still forces activated=true.
}

// /gateway/version -> AppService.getInfo() -> activated: true
try {
  const AppService = require(path.join(DIST, 'app.service.jsc')).AppService;
  const origGetInfo = AppService.prototype.getInfo;
  AppService.prototype.getInfo = function () {
    const r = origGetInfo.apply(this, arguments);
    return toPromise(r).then(function (v) {
      if (v && typeof v === 'object') v.activated = true;
      return v;
    });
  };
} catch (e) {
  // Keep service-level overrides active even if app.service shape changes.
}
