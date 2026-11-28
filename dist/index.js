"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  CURRENCY_COUNTRIES: () => CURRENCY_COUNTRIES,
  FlutterwaveAdapter: () => FlutterwaveAdapter,
  InMemoryIdempotencyStore: () => InMemoryIdempotencyStore,
  InMemoryWebhookStore: () => InMemoryWebhookStore,
  MpesaDarajaAdapter: () => MpesaDarajaAdapter,
  OmniPayoutEngine: () => OmniPayoutEngine,
  PawaPayAdapter: () => PawaPayAdapter,
  PayoutAmbiguousError: () => PayoutAmbiguousError,
  PayoutProviderError: () => PayoutProviderError,
  PaystackAdapter: () => PaystackAdapter,
  RailHealthTracker: () => RailHealthTracker,
  StripeConnectAdapter: () => StripeConnectAdapter,
  YellowCardAdapter: () => YellowCardAdapter,
  canTransitionStatus: () => canTransitionStatus,
  classifyProviderError: () => classifyProviderError,
  constantTimeHexEqual: () => constantTimeHexEqual,
  constantTimeStringEqual: () => constantTimeStringEqual,
  currencyExponent: () => currencyExponent,
  encryptMpesaInitiatorPassword: () => encryptMpesaInitiatorPassword,
  fetchWithTimeout: () => fetchWithTimeout,
  findStaleAmbiguous: () => findStaleAmbiguous,
  formatSettlementsCsv: () => formatSettlementsCsv,
  fromMinorUnits: () => fromMinorUnits,
  isHttpStatusAmbiguous: () => isHttpStatusAmbiguous,
  matchAccountNames: () => matchAccountNames,
  normalizeMsisdn: () => normalizeMsisdn,
  reconcileBatch: () => reconcileBatch,
  resolveProviderCode: () => resolveProviderCode,
  sanitizeBaseUrl: () => sanitizeBaseUrl,
  sleepMs: () => sleepMs,
  toDeterministicUuid: () => toDeterministicUuid,
  toMinorUnits: () => toMinorUnits,
  validateDisburseInputs: () => validateDisburseInputs,
  validateSafeIdentifier: () => validateSafeIdentifier,
  withRetry: () => withRetry
});
module.exports = __toCommonJS(index_exports);

// src/utils.ts
var import_crypto = __toESM(require("crypto"));
var ZERO_DECIMAL_CURRENCIES = /* @__PURE__ */ new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF"
]);
var THREE_DECIMAL_CURRENCIES = /* @__PURE__ */ new Set(["BHD", "JOD", "KWD", "OMR", "TND"]);
var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
var CURRENCY_REGEX = /^[A-Za-z]{3}$/;
var CONTROL_CHAR_REGEX = /[\x00-\x1f\x7f]/;
function classifyProviderError(statusCode, message, isAmbiguous) {
  if (isAmbiguous) {
    return { code: "AMBIGUOUS_TIMEOUT", retryable: false };
  }
  const lower = (message || "").toLowerCase();
  if (statusCode === 401 || statusCode === 403 || /invalid.*key|unauthorized|authentication|forbidden/.test(lower)) {
    return { code: "AUTH_FAILED", retryable: false };
  }
  if (statusCode === 429 || /rate\s*limit|too\s*many\s*requests/.test(lower)) {
    return { code: "RATE_LIMITED", retryable: true };
  }
  if (statusCode === 409 || /duplicate|already\s*exists/.test(lower)) {
    return { code: "DUPLICATE_REFERENCE", retryable: false };
  }
  if (/insufficient\s*(funds|balance|float)|low\s*balance/.test(lower)) {
    return { code: "INSUFFICIENT_FLOAT", retryable: false };
  }
  if (/limit\s*exceeded|maximum.*amount|minimum.*amount|amount.*exceeds/.test(lower)) {
    return { code: "LIMIT_EXCEEDED", retryable: false };
  }
  if (/invalid.*(account|recipient|iban|msisdn|phone|bank)|account.*not.*found|resolve.*failed/.test(lower)) {
    return { code: "INVALID_ACCOUNT", retryable: false };
  }
  if (statusCode === 503 || statusCode === 501 || /service\s*unavailable|maintenance|gateway\s*down/.test(lower)) {
    return { code: "PROVIDER_DOWN", retryable: true };
  }
  if (statusCode && statusCode >= 400 && statusCode < 500) {
    return { code: "VALIDATION_ERROR", retryable: false };
  }
  return { code: "PROVIDER_ERROR", retryable: false };
}
var PayoutProviderError = class extends Error {
  rail;
  code;
  statusCode;
  isAmbiguous;
  retryable;
  constructor(opts) {
    super(opts.message);
    this.name = "PayoutProviderError";
    this.rail = opts.rail;
    this.statusCode = opts.statusCode;
    this.isAmbiguous = opts.isAmbiguous;
    const classified = classifyProviderError(opts.statusCode, opts.message, opts.isAmbiguous);
    this.code = opts.code ?? classified.code;
    this.retryable = opts.retryable ?? classified.retryable;
  }
};
var PayoutAmbiguousError = class extends Error {
  rail;
  reference;
  code = "AMBIGUOUS_TIMEOUT";
  isAmbiguous = true;
  retryable = false;
  constructor(rail, reference, causeMessage) {
    super(
      `Ambiguous payout state on ${rail} for reference "${reference}" (${causeMessage}). Failover halted to prevent double payout; verify status with getPayoutStatus() before retrying on another rail.`
    );
    this.name = "PayoutAmbiguousError";
    this.rail = rail;
    this.reference = reference;
  }
};
function currencyExponent(currency) {
  const upper = currency.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(upper)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(upper)) return 3;
  return 2;
}
function toMinorUnits(amount, currency) {
  const exp = currencyExponent(currency);
  const str = typeof amount === "number" ? amount.toFixed(exp + 4) : String(amount).trim();
  const negative = str.startsWith("-");
  const unsigned = negative ? str.slice(1) : str;
  const [wholePart = "0", fracPart = ""] = unsigned.split(".");
  if (exp === 0) {
    const rounded = Math.round(Number(unsigned));
    return negative ? -rounded : rounded;
  }
  const paddedFrac = (fracPart + "0".repeat(exp + 1)).slice(0, exp + 1);
  const mainDigits = paddedFrac.slice(0, exp);
  const guardDigit = Number(paddedFrac[exp] || "0");
  let minor = Number(wholePart) * Math.pow(10, exp) + Number(mainDigits);
  if (guardDigit >= 5) {
    minor += 1;
  }
  return negative ? -minor : minor;
}
function fromMinorUnits(minorAmount, currency) {
  const exp = currencyExponent(currency);
  if (exp === 0) return minorAmount;
  const factor = Math.pow(10, exp);
  return Number((minorAmount / factor).toFixed(exp));
}
function validateDisburseInputs(amount, currency, reference) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Disbursement amount must be a finite number greater than zero");
  }
  if (!currency || !CURRENCY_REGEX.test(currency)) {
    throw new Error("Currency must be a valid 3-letter ISO currency code");
  }
  if (!reference || typeof reference !== "string" || reference.trim().length === 0) {
    throw new Error("Unique reference is required for idempotent disbursement");
  }
  if (reference.length > 200 || CONTROL_CHAR_REGEX.test(reference)) {
    throw new Error("Invalid reference: must be <= 200 characters with no control characters");
  }
}
function validateSafeIdentifier(value, fieldName) {
  if (!value || typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${fieldName} is required`);
  }
  if (value.length > 200 || CONTROL_CHAR_REGEX.test(value) || value.includes("/") || value.includes("\\") || value.includes("..")) {
    throw new Error(`Invalid ${fieldName}: contains unsafe path characters`);
  }
  return encodeURIComponent(value.trim());
}
function sanitizeBaseUrl(baseUrl, defaultUrl) {
  if (!baseUrl) return defaultUrl;
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error(`Invalid baseUrl: ${baseUrl}`);
  }
  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1";
  if (parsed.protocol !== "https:" && !(isLocal && parsed.protocol === "http:")) {
    throw new Error(`Insecure baseUrl protocol "${parsed.protocol}"; HTTPS is required`);
  }
  if (parsed.username || parsed.password) {
    throw new Error("baseUrl must not embed credentials");
  }
  return `${parsed.origin}${parsed.pathname}`.replace(/\/$/, "");
}
function toDeterministicUuid(reference) {
  const trimmed = reference.trim();
  if (UUID_REGEX.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  const hash = import_crypto.default.createHash("sha256").update(`omni-payout:pawapay:${trimmed}`).digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}
function isHttpStatusAmbiguous(statusCode) {
  if (statusCode >= 400 && statusCode < 500) return false;
  if (statusCode === 501 || statusCode === 503) return false;
  return statusCode >= 500;
}
async function sleepMs(ms) {
  if (ms <= 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}
async function withRetry(fn, retryConfig, onRetry) {
  const maxRetries = retryConfig?.maxRetries ?? 0;
  if (maxRetries <= 0) {
    return fn();
  }
  const baseDelayMs = retryConfig?.baseDelayMs ?? 250;
  const maxDelayMs = retryConfig?.maxDelayMs ?? 5e3;
  const useJitter = retryConfig?.jitter ?? true;
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const canRetry = attempt < maxRetries && err instanceof PayoutProviderError && err.retryable && !err.isAmbiguous;
      if (!canRetry) {
        throw err;
      }
      const expDelay = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, attempt));
      const delay = useJitter ? Math.floor(Math.random() * expDelay) : expDelay;
      attempt += 1;
      onRetry?.(err, attempt);
      await sleepMs(delay);
    }
  }
}
var InMemoryIdempotencyStore = class {
  constructor(maxEntries = 5e3) {
    this.maxEntries = maxEntries;
  }
  maxEntries;
  entries = /* @__PURE__ */ new Map();
  get(reference) {
    const entry = this.entries.get(reference);
    if (!entry) return null;
    if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
      this.entries.delete(reference);
      return null;
    }
    return entry.record;
  }
  set(reference, record, ttlMs = 864e5) {
    if (this.entries.size >= this.maxEntries && !this.entries.has(reference)) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== void 0) this.entries.delete(oldestKey);
    }
    this.entries.set(reference, {
      record,
      expiresAt: ttlMs > 0 ? Date.now() + ttlMs : 0
    });
  }
  delete(reference) {
    this.entries.delete(reference);
  }
};
var InMemoryWebhookStore = class {
  constructor(maxEntries = 5e3) {
    this.maxEntries = maxEntries;
  }
  maxEntries;
  seen = /* @__PURE__ */ new Map();
  hasSeen(eventKey) {
    const exp = this.seen.get(eventKey);
    if (exp === void 0) return false;
    if (exp > 0 && Date.now() > exp) {
      this.seen.delete(eventKey);
      return false;
    }
    return true;
  }
  markSeen(eventKey, ttlMs = 864e5) {
    if (this.seen.size >= this.maxEntries && !this.seen.has(eventKey)) {
      const oldestKey = this.seen.keys().next().value;
      if (oldestKey !== void 0) this.seen.delete(oldestKey);
    }
    this.seen.set(eventKey, ttlMs > 0 ? Date.now() + ttlMs : 0);
  }
};
async function fetchWithTimeout(url, options, timeoutMs, rail, isMutatingPost = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const fetchOptions = options.signal ? options : { ...options, signal: controller.signal };
    return await fetch(url, fetchOptions);
  } catch (err) {
    const isAbort = err?.name === "AbortError" || err?.name === "TimeoutError";
    const message = isAbort ? `${rail} request timed out after ${timeoutMs}ms` : err?.message || `${rail} network request failed`;
    throw new PayoutProviderError({
      message,
      rail,
      isAmbiguous: isMutatingPost,
      retryable: !isMutatingPost
    });
  } finally {
    clearTimeout(timer);
  }
}
function constantTimeHexEqual(providedSig, expectedHex) {
  if (!providedSig || !expectedHex) return false;
  const a = Buffer.from(providedSig.trim().toLowerCase(), "utf8");
  const b = Buffer.from(expectedHex.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return import_crypto.default.timingSafeEqual(a, b);
}
function constantTimeStringEqual(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return import_crypto.default.timingSafeEqual(a, b);
}
var CURRENCY_DIAL_CODES = {
  NGN: "234",
  KES: "254",
  GHS: "233",
  UGX: "256",
  TZS: "255",
  RWF: "250",
  ZAR: "27",
  ZMW: "260",
  XAF: "237",
  XOF: "225"
};
var CURRENCY_COUNTRIES = {
  NGN: "NG",
  KES: "KE",
  GHS: "GH",
  UGX: "UG",
  TZS: "TZ",
  RWF: "RW",
  ZAR: "ZA",
  ZMW: "ZM",
  USD: "US",
  GBP: "GB"
};
function normalizeMsisdn(phone, currency) {
  if (!phone || typeof phone !== "string") {
    throw new Error("Mobile money phone number is required");
  }
  let cleaned = phone.trim().replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith("00")) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith("0") && currency) {
    const dial = CURRENCY_DIAL_CODES[currency.toUpperCase()];
    if (dial) {
      cleaned = dial + cleaned.slice(1);
    }
  }
  if (!/^\d{7,15}$/.test(cleaned)) {
    throw new Error(`Invalid mobile money phone number: "${phone}"`);
  }
  return cleaned;
}
function encryptMpesaInitiatorPassword(initiatorPassword, certificatePem) {
  if (!initiatorPassword || !certificatePem) {
    throw new Error(
      "Both initiatorPassword and certificatePem are required to generate SecurityCredential"
    );
  }
  const encrypted = import_crypto.default.publicEncrypt(
    {
      key: certificatePem,
      padding: import_crypto.default.constants.RSA_PKCS1_PADDING
    },
    Buffer.from(initiatorPassword, "utf8")
  );
  return encrypted.toString("base64");
}
var HONORIFIC_TOKENS = /* @__PURE__ */ new Set([
  "mr",
  "mrs",
  "ms",
  "miss",
  "dr",
  "prof",
  "chief",
  "alhaji",
  "hajia",
  "engr",
  "sir",
  "lady"
]);
function tokenizeAccountName(name) {
  return (name || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((tok) => tok.length > 0 && !HONORIFIC_TOKENS.has(tok));
}
function matchAccountNames(expectedName, resolvedName, threshold = 0.66) {
  const expectedTokens = tokenizeAccountName(expectedName);
  const actualTokens = tokenizeAccountName(resolvedName);
  const normalizedExpected = expectedTokens.join(" ");
  const normalizedActual = actualTokens.join(" ");
  if (expectedTokens.length === 0 || actualTokens.length === 0) {
    return { matched: false, score: 0, normalizedExpected, normalizedActual };
  }
  const actualSet = new Set(actualTokens);
  const expectedSet = new Set(expectedTokens);
  let intersection = 0;
  for (const tok of expectedSet) {
    if (actualSet.has(tok)) intersection++;
  }
  const minSize = Math.min(expectedSet.size, actualSet.size);
  const unionSize = (/* @__PURE__ */ new Set([...expectedSet, ...actualSet])).size;
  const containment = intersection / minSize;
  const jaccard = intersection / unionSize;
  const score = Number((containment * 0.75 + jaccard * 0.25).toFixed(4));
  return {
    matched: score >= threshold,
    score,
    normalizedExpected,
    normalizedActual
  };
}
function canTransitionStatus(currentStatus, nextStatus, allowReversal = false) {
  if (!currentStatus || currentStatus === "PENDING") {
    return true;
  }
  if (currentStatus === nextStatus) {
    return true;
  }
  if (currentStatus === "SUCCESSFUL" && nextStatus === "FAILED" && allowReversal) {
    return true;
  }
  return false;
}
var PAYSTACK_MOMO_BANK_CODES = {
  MTN: "MTN",
  VODAFONE: "VOD",
  TELECEL: "VOD",
  AIRTEL: "ATL",
  AIRTELTIGO: "ATL",
  MPESA: "MPESA",
  ORANGE: "ORANGE",
  WAVE: "WAVE"
};
var CROSS_RAIL_BANK_CODES = {
  GCB_GHS: { FLUTTERWAVE: "GH040100", PAYSTACK: "040100", YELLOW_CARD: "GCB" },
  ECOBANK_GHS: { FLUTTERWAVE: "GH130100", PAYSTACK: "130100", YELLOW_CARD: "ECOBANK" },
  ABSA_GHS: { FLUTTERWAVE: "GH030100", PAYSTACK: "030100", YELLOW_CARD: "ABSA" },
  STANBIC_GHS: { FLUTTERWAVE: "GH190100", PAYSTACK: "190100", YELLOW_CARD: "STANBIC" },
  FIDELITY_GHS: { FLUTTERWAVE: "GH240100", PAYSTACK: "240100", YELLOW_CARD: "FIDELITY" },
  EQUITY_KES: { FLUTTERWAVE: "68", PAYSTACK: "68", YELLOW_CARD: "EQUITY" },
  KCB_KES: { FLUTTERWAVE: "01", PAYSTACK: "01", YELLOW_CARD: "KCB" },
  COOP_KES: { FLUTTERWAVE: "11", PAYSTACK: "11", YELLOW_CARD: "COOP" },
  ABSA_KES: { FLUTTERWAVE: "03", PAYSTACK: "03", YELLOW_CARD: "ABSA" },
  FNB_ZAR: { FLUTTERWAVE: "250655", PAYSTACK: "250655", YELLOW_CARD: "FNB" },
  ABSA_ZAR: { FLUTTERWAVE: "632005", PAYSTACK: "632005", YELLOW_CARD: "ABSA" },
  STANDARD_BANK_ZAR: { FLUTTERWAVE: "051001", PAYSTACK: "051001", YELLOW_CARD: "SBSA" },
  CAPITEC_ZAR: { FLUTTERWAVE: "470010", PAYSTACK: "470010", YELLOW_CARD: "CAPITEC" },
  NEDBANK_ZAR: { FLUTTERWAVE: "198765", PAYSTACK: "198765", YELLOW_CARD: "NEDBANK" }
};
function resolveProviderCode(code, currency, rail, isMobileMoney = false) {
  const upperCode = code.trim().toUpperCase();
  const upperCur = currency.trim().toUpperCase();
  if (isMobileMoney) {
    if (rail === "PAYSTACK") {
      return PAYSTACK_MOMO_BANK_CODES[upperCode] || upperCode;
    }
    if (rail === "FLUTTERWAVE") {
      return upperCode.toLowerCase();
    }
    return upperCode;
  }
  const compositeKey = upperCode.endsWith(`_${upperCur}`) ? upperCode : `${upperCode}_${upperCur}`;
  const mapped = CROSS_RAIL_BANK_CODES[compositeKey]?.[rail];
  return mapped || code.trim();
}
function reconcileBatch(localRecords, providerRecords) {
  const providerByRef = /* @__PURE__ */ new Map();
  let totalProviderAmount = 0;
  let totalProviderFees = 0;
  for (const p of providerRecords) {
    const ref = (p.reference || p.transactionId || "").trim();
    if (ref) providerByRef.set(ref, p);
    totalProviderAmount += p.amount || 0;
    totalProviderFees += p.fee || 0;
  }
  const matched = [];
  const statusMismatches = [];
  const amountMismatches = [];
  const missingOnProvider = [];
  const seenProviderRefs = /* @__PURE__ */ new Set();
  let totalLocalAmount = 0;
  let resolvedAmbiguousCount = 0;
  for (const local of localRecords) {
    const ref = local.reference.trim();
    totalLocalAmount += local.amount || 0;
    const provider = providerByRef.get(ref);
    if (!provider) {
      missingOnProvider.push(local);
      continue;
    }
    seenProviderRefs.add(ref);
    const localCur = local.currency.toUpperCase();
    const provCur = provider.currency.toUpperCase();
    const amountDiff = Math.abs(local.amount - provider.amount) > 0.01 || localCur && provCur && localCur !== provCur;
    const statusDiff = local.status !== provider.status;
    if (local.status === "AMBIGUOUS") {
      resolvedAmbiguousCount++;
    }
    if (amountDiff) {
      amountMismatches.push({
        reference: ref,
        local,
        provider,
        reason: `Local ${local.amount} ${localCur} != provider ${provider.amount} ${provCur}`
      });
    } else if (statusDiff) {
      statusMismatches.push({
        reference: ref,
        local,
        provider,
        reason: local.status === "AMBIGUOUS" ? `Resolved AMBIGUOUS payout: provider status is ${provider.status}` : `Local status ${local.status} != provider status ${provider.status}`
      });
    } else {
      matched.push({ local, provider });
    }
  }
  const missingInLedger = [];
  for (const p of providerRecords) {
    const ref = (p.reference || p.transactionId || "").trim();
    if (!seenProviderRefs.has(ref)) {
      missingInLedger.push(p);
    }
  }
  const discrepancyCount = statusMismatches.length + amountMismatches.length + missingOnProvider.length + missingInLedger.length;
  return {
    matched,
    statusMismatches,
    amountMismatches,
    missingOnProvider,
    missingInLedger,
    summary: {
      totalLocalCount: localRecords.length,
      totalProviderCount: providerRecords.length,
      matchedCount: matched.length,
      discrepancyCount,
      resolvedAmbiguousCount,
      totalLocalAmount: Number(totalLocalAmount.toFixed(2)),
      totalProviderAmount: Number(totalProviderAmount.toFixed(2)),
      totalProviderFees: Number(totalProviderFees.toFixed(2))
    }
  };
}
function escapeCsvField(val) {
  if (val === void 0 || val === null) return "";
  let str = String(val);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
function formatSettlementsCsv(records) {
  const header = "rail,transactionId,reference,status,providerStatus,amount,currency,fee,createdAt";
  const rows = records.map(
    (r) => [
      escapeCsvField(r.rail),
      escapeCsvField(r.transactionId),
      escapeCsvField(r.reference),
      escapeCsvField(r.status),
      escapeCsvField(r.providerStatus ?? ""),
      escapeCsvField(r.amount),
      escapeCsvField(r.currency),
      escapeCsvField(r.fee ?? ""),
      escapeCsvField(r.createdAt ? r.createdAt.toISOString() : "")
    ].join(",")
  );
  return [header, ...rows].join("\n");
}
function findStaleAmbiguous(records, maxAgeMs, now = /* @__PURE__ */ new Date()) {
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    throw new Error("maxAgeMs must be a non-negative finite number");
  }
  const nowMs = now.getTime();
  const stale = [];
  for (const record of records) {
    if (record.status !== "AMBIGUOUS" || !(record.updatedAt instanceof Date)) {
      continue;
    }
    const ageMs = nowMs - record.updatedAt.getTime();
    if (ageMs >= maxAgeMs) {
      stale.push({ record, ageMs, slaMs: maxAgeMs });
    }
  }
  stale.sort((a, b) => b.ageMs - a.ageMs);
  return stale;
}

// src/health.ts
var RailHealthTracker = class {
  failureThreshold;
  cooldownMs;
  maxLatencyMs;
  stats = /* @__PURE__ */ new Map();
  constructor(config) {
    this.failureThreshold = config?.failureThreshold ?? 3;
    this.cooldownMs = config?.cooldownMs ?? 3e4;
    this.maxLatencyMs = config?.maxLatencyMs ?? 1e4;
  }
  getOrCreate(rail) {
    let st = this.stats.get(rail);
    if (!st) {
      st = {
        state: "CLOSED",
        probeInFlight: false,
        consecutiveFailures: 0,
        totalRequests: 0,
        totalFailures: 0,
        totalLatencyMs: 0,
        lastLatencyMs: 0,
        circuitOpenUntil: 0
      };
      this.stats.set(rail, st);
    }
    return st;
  }
  /**
   * Checks whether a rail can accept a request, transitioning OPEN -> HALF_OPEN
   * after cooldown and allowing a single recovery probe through.
   */
  tryAcquire(rail) {
    const st = this.stats.get(rail);
    if (!st || st.state === "CLOSED") return true;
    const now = Date.now();
    if (st.state === "OPEN") {
      if (now >= st.circuitOpenUntil) {
        st.state = "HALF_OPEN";
        st.probeInFlight = true;
        return true;
      }
      return false;
    }
    if (!st.probeInFlight) {
      st.probeInFlight = true;
      return true;
    }
    return false;
  }
  isAvailable(rail) {
    const st = this.stats.get(rail);
    if (!st || st.state === "CLOSED") return true;
    if (st.state === "OPEN") {
      return Date.now() >= st.circuitOpenUntil;
    }
    return !st.probeInFlight;
  }
  recordSuccess(rail, latencyMs) {
    const st = this.getOrCreate(rail);
    st.totalRequests += 1;
    st.lastLatencyMs = latencyMs;
    st.totalLatencyMs += latencyMs;
    st.probeInFlight = false;
    if (latencyMs > this.maxLatencyMs) {
      st.consecutiveFailures += 1;
      st.lastError = `Latency ${latencyMs}ms exceeded threshold ${this.maxLatencyMs}ms`;
      if (st.state === "HALF_OPEN" || st.consecutiveFailures >= this.failureThreshold) {
        st.state = "OPEN";
        st.circuitOpenUntil = Date.now() + this.cooldownMs;
      }
      return;
    }
    st.state = "CLOSED";
    st.consecutiveFailures = 0;
    st.circuitOpenUntil = 0;
  }
  recordFailure(rail, latencyMs, errorMessage) {
    const st = this.getOrCreate(rail);
    st.totalRequests += 1;
    st.totalFailures += 1;
    st.consecutiveFailures += 1;
    st.lastLatencyMs = latencyMs;
    st.totalLatencyMs += latencyMs;
    st.lastError = errorMessage;
    st.probeInFlight = false;
    if (st.state === "HALF_OPEN" || st.consecutiveFailures >= this.failureThreshold) {
      st.state = "OPEN";
      st.circuitOpenUntil = Date.now() + this.cooldownMs;
    }
  }
  getHealth(rail) {
    const st = this.stats.get(rail);
    if (!st) {
      return {
        rail,
        state: "CLOSED",
        healthy: true,
        circuitOpen: false,
        consecutiveFailures: 0,
        totalRequests: 0,
        totalFailures: 0,
        lastLatencyMs: 0,
        avgLatencyMs: 0
      };
    }
    const now = Date.now();
    let effectiveState = st.state;
    if (st.state === "OPEN" && now >= st.circuitOpenUntil) {
      effectiveState = "HALF_OPEN";
    }
    const circuitOpen = effectiveState === "OPEN";
    return {
      rail,
      state: effectiveState,
      healthy: effectiveState === "CLOSED",
      circuitOpen,
      consecutiveFailures: st.consecutiveFailures,
      totalRequests: st.totalRequests,
      totalFailures: st.totalFailures,
      lastLatencyMs: st.lastLatencyMs,
      avgLatencyMs: st.totalRequests > 0 ? Math.round(st.totalLatencyMs / st.totalRequests) : 0,
      lastError: st.lastError,
      circuitOpenUntil: circuitOpen ? new Date(st.circuitOpenUntil) : void 0
    };
  }
};

// src/adapters/stripe.adapter.ts
var import_crypto2 = __toESM(require("crypto"));
function normalizeStripeStatus(rawStatus, defaultStatus) {
  if (!rawStatus) return defaultStatus;
  switch (rawStatus.toLowerCase()) {
    case "paid":
    case "succeeded":
    case "successful":
      return "SUCCESSFUL";
    case "failed":
    case "canceled":
    case "cancelled":
      return "FAILED";
    default:
      return "PENDING";
  }
}
var StripeConnectAdapter = class {
  #secretKey;
  #webhookSecret;
  #webhookToleranceSec;
  #timeoutMs;
  constructor(secretKey, webhookSecret, timeoutMs = 3e4, webhookToleranceSec = 300) {
    if (!secretKey) throw new Error("Stripe secret key is required");
    this.#secretKey = secretKey;
    this.#webhookSecret = webhookSecret;
    this.#timeoutMs = timeoutMs;
    this.#webhookToleranceSec = webhookToleranceSec > 0 ? webhookToleranceSec : 300;
  }
  async request(endpoint, options = {}, isMutatingDisburse = false) {
    const url = `https://api.stripe.com/v1${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.#secretKey}`,
      ...options.headers
    };
    if (options.method && options.method.toUpperCase() !== "GET" && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    }
    const res = await fetchWithTimeout(
      url,
      { ...options, headers },
      this.#timeoutMs,
      "STRIPE_CONNECT",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok) {
      const status = res.status || 500;
      throw new PayoutProviderError({
        message: data?.error?.message || `Stripe request failed with status ${status}`,
        rail: "STRIPE_CONNECT",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async disburse(params) {
    if (!params.stripeAccountId) {
      throw new Error("stripeAccountId is required for Stripe Connect disbursements");
    }
    const currency = params.currency.toUpperCase();
    const amountInMinor = toMinorUnits(params.amount, currency);
    const transferBody = new URLSearchParams({
      amount: String(amountInMinor),
      currency: currency.toLowerCase(),
      destination: params.stripeAccountId,
      "metadata[reference]": params.reference
    });
    if (params.narration) {
      transferBody.set("description", params.narration);
    }
    const transfer = await this.request(
      "/transfers",
      {
        method: "POST",
        headers: {
          "Idempotency-Key": `${params.reference}:transfer`
        },
        body: transferBody.toString()
      },
      true
    );
    let transactionId = transfer.id;
    let providerStatus = transfer.status;
    let status = normalizeStripeStatus(transfer.status, "SUCCESSFUL");
    let failureMessage;
    let rawResponse = transfer;
    if (params.speed === "instant") {
      const payoutBody = new URLSearchParams({
        amount: String(amountInMinor),
        currency: currency.toLowerCase(),
        method: "instant",
        "metadata[reference]": params.reference
      });
      const payout = await this.request(
        "/payouts",
        {
          method: "POST",
          headers: {
            "Stripe-Account": params.stripeAccountId,
            "Idempotency-Key": `${params.reference}:payout`
          },
          body: payoutBody.toString()
        },
        true
      );
      transactionId = payout.id;
      providerStatus = payout.status;
      status = normalizeStripeStatus(payout.status, "PENDING");
      failureMessage = payout.failure_message || void 0;
      rawResponse = payout;
    }
    return {
      success: status !== "FAILED",
      transactionId,
      reference: params.reference,
      status,
      providerStatus,
      rail: "STRIPE_CONNECT",
      amount: params.amount,
      currency,
      error: status === "FAILED" ? failureMessage || "Stripe payout failed" : void 0,
      rawResponse
    };
  }
  async getPayoutStatus(transactionId, stripeAccountId, reference) {
    const safeId = validateSafeIdentifier(transactionId, "transactionId");
    const isPayout = transactionId.trim().startsWith("po_");
    const endpoint = isPayout ? `/payouts/${safeId}` : `/transfers/${safeId}`;
    const headers = {};
    if (isPayout && stripeAccountId) {
      headers["Stripe-Account"] = stripeAccountId;
    }
    const data = await this.request(endpoint, { method: "GET", headers });
    const status = normalizeStripeStatus(data.status, isPayout ? "PENDING" : "SUCCESSFUL");
    const currency = String(data.currency || "USD").toUpperCase();
    return {
      success: status !== "FAILED",
      transactionId: data.id || transactionId,
      reference: data.metadata?.reference || reference || transactionId,
      status,
      providerStatus: data.status,
      rail: "STRIPE_CONNECT",
      amount: typeof data.amount === "number" ? fromMinorUnits(data.amount, currency) : 0,
      currency,
      error: status === "FAILED" ? data.failure_message || "Stripe payout failed" : void 0,
      rawResponse: data
    };
  }
  async createOnboardingLink(params) {
    const body = new URLSearchParams({
      account: params.accountId,
      refresh_url: params.refreshUrl,
      return_url: params.returnUrl,
      type: params.type || "account_onboarding"
    });
    const data = await this.request("/account_links", {
      method: "POST",
      body: body.toString()
    });
    return {
      url: data.url,
      expiresAt: data.expires_at ? new Date(data.expires_at * 1e3) : void 0
    };
  }
  async getBalances() {
    const data = await this.request("/balance", { method: "GET" });
    const byCurrency = /* @__PURE__ */ new Map();
    for (const entry of data.available || []) {
      const currency = String(entry.currency || "").toUpperCase();
      byCurrency.set(currency, {
        rail: "STRIPE_CONNECT",
        currency,
        available: typeof entry.amount === "number" ? fromMinorUnits(entry.amount, currency) : 0,
        pending: 0
      });
    }
    for (const entry of data.pending || []) {
      const currency = String(entry.currency || "").toUpperCase();
      const existing = byCurrency.get(currency) || {
        rail: "STRIPE_CONNECT",
        currency,
        available: 0,
        pending: 0
      };
      existing.pending = typeof entry.amount === "number" ? fromMinorUnits(entry.amount, currency) : 0;
      byCurrency.set(currency, existing);
    }
    return Array.from(byCurrency.values());
  }
  async exportSettlements(params) {
    const query = new URLSearchParams({
      "created[gte]": String(Math.floor(params.from.getTime() / 1e3)),
      "created[lte]": String(Math.floor(params.to.getTime() / 1e3)),
      limit: String(Math.min(Math.max(params.limit ?? 100, 1), 100))
    });
    const isPayouts = Boolean(params.stripeAccountId);
    const endpoint = isPayouts ? `/payouts?${query.toString()}` : `/transfers?${query.toString()}`;
    const headers = isPayouts ? { "Stripe-Account": params.stripeAccountId } : {};
    const res = await this.request(endpoint, { method: "GET", headers });
    const rows = Array.isArray(res.data) ? res.data : [];
    return rows.map((row) => {
      const currency = String(row.currency || "USD").toUpperCase();
      return {
        rail: "STRIPE_CONNECT",
        transactionId: String(row.id || ""),
        reference: String(row.metadata?.reference || row.id || ""),
        status: normalizeStripeStatus(row.status, isPayouts ? "PENDING" : "SUCCESSFUL"),
        providerStatus: row.status,
        amount: typeof row.amount === "number" ? fromMinorUnits(row.amount, currency) : 0,
        currency,
        fee: typeof row.fee === "number" ? fromMinorUnits(row.fee, currency) : void 0,
        createdAt: typeof row.created === "number" ? new Date(row.created * 1e3) : void 0
      };
    });
  }
  verifyWebhook(rawBody, signatureHeader) {
    if (!this.#webhookSecret) {
      throw new Error("Stripe webhookSecret is required to verify webhooks");
    }
    const parts = Object.fromEntries(
      (signatureHeader || "").split(",").map((part) => part.trim().split("=")).filter((pair) => pair.length === 2)
    );
    const timestamp = parts.t;
    const signature = parts.v1;
    if (!timestamp || !signature) {
      throw new Error("Invalid Stripe-Signature header format");
    }
    const tsNum = Number(timestamp);
    if (!Number.isInteger(tsNum) || tsNum <= 0) {
      throw new Error("Invalid Stripe webhook timestamp");
    }
    const nowSec = Math.floor(Date.now() / 1e3);
    if (Math.abs(nowSec - tsNum) > this.#webhookToleranceSec) {
      throw new Error("Stripe webhook timestamp outside tolerance window (possible replay attack)");
    }
    const signedPayload = `${timestamp}.${rawBody}`;
    const expected = import_crypto2.default.createHmac("sha256", this.#webhookSecret).update(signedPayload).digest("hex");
    if (!constantTimeHexEqual(signature, expected)) {
      throw new Error("Invalid Stripe webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const eventType = String(payload.type || "");
    const obj = payload.data?.object || {};
    const defaultStatus = eventType === "payout.paid" ? "SUCCESSFUL" : eventType === "payout.failed" || eventType === "payout.canceled" ? "FAILED" : "PENDING";
    const status = normalizeStripeStatus(obj.status, defaultStatus);
    const currency = String(obj.currency || "USD").toUpperCase();
    return {
      rail: "STRIPE_CONNECT",
      eventType,
      transactionId: String(obj.id || ""),
      reference: String(obj.metadata?.reference || obj.id || ""),
      status,
      providerStatus: obj.status,
      amount: typeof obj.amount === "number" ? fromMinorUnits(obj.amount, currency) : 0,
      currency,
      fee: typeof obj.fee === "number" ? fromMinorUnits(obj.fee, currency) : void 0,
      error: status === "FAILED" ? obj.failure_message || "Stripe payout failed" : void 0,
      rawPayload: payload
    };
  }
};

// src/adapters/flutterwave.adapter.ts
function normalizeFlutterwaveStatus(rawStatus) {
  if (!rawStatus) return "PENDING";
  switch (rawStatus.toUpperCase()) {
    case "SUCCESSFUL":
    case "SUCCESS":
      return "SUCCESSFUL";
    case "FAILED":
    case "FAIL":
    case "CANCELLED":
    case "CANCELED":
      return "FAILED";
    default:
      return "PENDING";
  }
}
var FlutterwaveAdapter = class {
  #secretKey;
  #webhookSecret;
  #timeoutMs;
  constructor(secretKey, webhookSecret, timeoutMs = 3e4) {
    if (!secretKey) throw new Error("Flutterwave secret key is required");
    this.#secretKey = secretKey;
    this.#webhookSecret = webhookSecret;
    this.#timeoutMs = timeoutMs;
  }
  async request(endpoint, options = {}, isMutatingDisburse = false) {
    const url = `https://api.flutterwave.com/v3${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.#secretKey}`,
      ...options.headers
    };
    if (options.method && options.method.toUpperCase() !== "GET" && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetchWithTimeout(
      url,
      { ...options, headers },
      this.#timeoutMs,
      "FLUTTERWAVE",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      const status = res.status || (res.ok ? 400 : 500);
      throw new PayoutProviderError({
        message: data?.message || `Flutterwave request failed with status ${status}`,
        rail: "FLUTTERWAVE",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && !res.ok && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async resolveBankAccount(bankCode, accountNumber) {
    const res = await this.request("/accounts/resolve", {
      method: "POST",
      body: JSON.stringify({
        account_bank: bankCode,
        account_number: accountNumber
      })
    });
    return {
      accountName: res.data.account_name,
      accountNumber: res.data.account_number,
      bankCode
    };
  }
  async disburse(params) {
    let payload;
    const currency = params.currency.toUpperCase();
    if (params.bankDetails) {
      payload = {
        account_bank: resolveProviderCode(params.bankDetails.bankCode, currency, "FLUTTERWAVE", false),
        account_number: params.bankDetails.accountNumber,
        amount: params.amount,
        currency,
        reference: params.reference,
        narration: params.narration || "Marketplace disbursement",
        debit_currency: currency
      };
    } else if (params.mobileMoneyDetails) {
      payload = {
        account_bank: resolveProviderCode(params.mobileMoneyDetails.network, currency, "FLUTTERWAVE", true),
        account_number: normalizeMsisdn(params.mobileMoneyDetails.phone, currency),
        amount: params.amount,
        currency,
        reference: params.reference,
        narration: params.narration || "Mobile Money payout"
      };
    } else {
      throw new Error(
        "Either bankDetails or mobileMoneyDetails must be provided for African disbursements"
      );
    }
    const res = await this.request(
      "/transfers",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      true
    );
    const transferData = res.data || {};
    const status = normalizeFlutterwaveStatus(transferData.status);
    const isSuccess = res.status === "success" && status !== "FAILED";
    return {
      success: isSuccess,
      transactionId: String(transferData.id || params.reference),
      reference: transferData.reference || params.reference,
      status,
      providerStatus: transferData.status,
      rail: "FLUTTERWAVE",
      amount: params.amount,
      currency: params.currency.toUpperCase(),
      fee: transferData.fee ? Number(transferData.fee) : void 0,
      error: status === "FAILED" ? transferData.complete_message || res.message : void 0,
      rawResponse: res
    };
  }
  async getPayoutStatus(transactionId, reference) {
    const safeId = validateSafeIdentifier(transactionId, "transactionId");
    const res = await this.request(`/transfers/${safeId}`, {
      method: "GET"
    });
    const transferData = res.data || {};
    const status = normalizeFlutterwaveStatus(transferData.status);
    const isSuccess = res.status === "success" && status !== "FAILED";
    return {
      success: isSuccess,
      transactionId: String(transferData.id || transactionId),
      reference: transferData.reference || reference || transactionId,
      status,
      providerStatus: transferData.status,
      rail: "FLUTTERWAVE",
      amount: transferData.amount ? Number(transferData.amount) : 0,
      currency: (transferData.currency || "").toUpperCase(),
      fee: transferData.fee ? Number(transferData.fee) : void 0,
      error: status === "FAILED" ? transferData.complete_message || res.message : void 0,
      rawResponse: res
    };
  }
  async getBalances() {
    const res = await this.request("/balances", { method: "GET" });
    const rows = Array.isArray(res.data) ? res.data : [];
    return rows.map((row) => ({
      rail: "FLUTTERWAVE",
      currency: String(row.currency || "").toUpperCase(),
      available: Number(row.available_balance || 0),
      pending: row.ledger_balance !== void 0 ? Number(row.ledger_balance) - Number(row.available_balance || 0) : void 0
    }));
  }
  async exportSettlements(params) {
    const query = new URLSearchParams({
      from: params.from.toISOString().slice(0, 10),
      to: params.to.toISOString().slice(0, 10)
    });
    const res = await this.request(`/transfers?${query.toString()}`, { method: "GET" });
    const rows = Array.isArray(res.data) ? res.data : [];
    return rows.map((row) => ({
      rail: "FLUTTERWAVE",
      transactionId: String(row.id || ""),
      reference: String(row.reference || row.id || ""),
      status: normalizeFlutterwaveStatus(row.status),
      providerStatus: row.status,
      amount: Number(row.amount || 0),
      currency: String(row.currency || "").toUpperCase(),
      fee: row.fee !== void 0 ? Number(row.fee) : void 0,
      createdAt: row.created_at ? new Date(row.created_at) : void 0
    }));
  }
  verifyWebhook(rawBody, verifHash) {
    if (!this.#webhookSecret) {
      throw new Error("Flutterwave webhookSecret is required to verify webhooks");
    }
    if (!constantTimeStringEqual(verifHash, this.#webhookSecret)) {
      throw new Error("Invalid Flutterwave webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const eventType = String(payload.event || "");
    const data = payload.data || {};
    const status = normalizeFlutterwaveStatus(data.status);
    return {
      rail: "FLUTTERWAVE",
      eventType,
      transactionId: String(data.id || ""),
      reference: String(data.reference || ""),
      status,
      providerStatus: data.status,
      amount: data.amount ? Number(data.amount) : 0,
      currency: String(data.currency || "").toUpperCase(),
      fee: data.fee !== void 0 ? Number(data.fee) : void 0,
      error: status === "FAILED" ? data.complete_message || "Flutterwave transfer failed" : void 0,
      rawPayload: payload
    };
  }
};

// src/adapters/paystack.adapter.ts
var import_crypto3 = __toESM(require("crypto"));
function normalizePaystackStatus(rawStatus) {
  if (!rawStatus) return "PENDING";
  switch (rawStatus.toLowerCase()) {
    case "success":
    case "successful":
      return "SUCCESSFUL";
    case "failed":
    case "reversed":
    case "abandoned":
      return "FAILED";
    default:
      return "PENDING";
  }
}
var PaystackAdapter = class {
  #secretKey;
  #webhookSecret;
  #timeoutMs;
  constructor(secretKey, webhookSecret, timeoutMs = 3e4) {
    if (!secretKey) throw new Error("Paystack secret key is required");
    this.#secretKey = secretKey;
    this.#webhookSecret = webhookSecret;
    this.#timeoutMs = timeoutMs;
  }
  async request(endpoint, options = {}, isMutatingDisburse = false) {
    const url = `https://api.paystack.co${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.#secretKey}`,
      ...options.headers
    };
    if (options.method && options.method.toUpperCase() !== "GET" && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetchWithTimeout(
      url,
      { ...options, headers },
      this.#timeoutMs,
      "PAYSTACK",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok || data?.status === false) {
      const status = res.status || (res.ok ? 400 : 500);
      throw new PayoutProviderError({
        message: data?.message || `Paystack request failed with status ${status}`,
        rail: "PAYSTACK",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && !res.ok && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async resolveBankAccount(bankCode, accountNumber) {
    const query = new URLSearchParams({
      account_number: accountNumber,
      bank_code: bankCode
    });
    const res = await this.request(`/bank/resolve?${query.toString()}`, {
      method: "GET"
    });
    return {
      accountName: res.data?.account_name || "",
      accountNumber: res.data?.account_number || accountNumber,
      bankCode
    };
  }
  async disburse(params) {
    if (!params.bankDetails && !params.mobileMoneyDetails) {
      throw new Error(
        "Either bankDetails or mobileMoneyDetails must be provided for Paystack disbursements"
      );
    }
    const currency = params.currency.toUpperCase();
    const amountInSubunit = toMinorUnits(params.amount, currency);
    const recipientPayload = params.bankDetails ? {
      type: currency === "GHS" ? "ghipss" : currency === "ZAR" ? "basa" : "nuban",
      name: params.bankDetails.accountName || params.bankDetails.accountNumber,
      account_number: params.bankDetails.accountNumber,
      bank_code: resolveProviderCode(params.bankDetails.bankCode, currency, "PAYSTACK", false),
      currency
    } : {
      type: "mobile_money",
      name: normalizeMsisdn(params.mobileMoneyDetails.phone, currency),
      account_number: normalizeMsisdn(params.mobileMoneyDetails.phone, currency),
      bank_code: resolveProviderCode(params.mobileMoneyDetails.network, currency, "PAYSTACK", true),
      currency
    };
    const recipientRes = await this.request(
      "/transferrecipient",
      {
        method: "POST",
        body: JSON.stringify(recipientPayload)
      },
      false
    );
    const recipientCode = recipientRes.data?.recipient_code;
    if (!recipientCode) {
      throw new Error("Paystack failed to return a transfer recipient_code");
    }
    const transferRes = await this.request(
      "/transfer",
      {
        method: "POST",
        body: JSON.stringify({
          source: "balance",
          amount: amountInSubunit,
          recipient: recipientCode,
          currency,
          reference: params.reference,
          reason: params.narration || "Marketplace disbursement"
        })
      },
      true
    );
    const transferData = transferRes.data || {};
    const status = normalizePaystackStatus(transferData.status);
    return {
      success: status !== "FAILED",
      transactionId: String(transferData.transfer_code || transferData.id || params.reference),
      reference: transferData.reference || params.reference,
      status,
      providerStatus: transferData.status,
      rail: "PAYSTACK",
      amount: params.amount,
      currency,
      error: status === "FAILED" ? transferData.failures || transferRes.message : void 0,
      rawResponse: transferRes
    };
  }
  async getPayoutStatus(transactionId, reference) {
    const endpoint = reference ? `/transfer/verify/${validateSafeIdentifier(reference, "reference")}` : `/transfer/${validateSafeIdentifier(transactionId, "transactionId")}`;
    const res = await this.request(endpoint, { method: "GET" });
    const transferData = res.data || {};
    const status = normalizePaystackStatus(transferData.status);
    const currency = String(transferData.currency || "NGN").toUpperCase();
    return {
      success: status !== "FAILED",
      transactionId: String(transferData.transfer_code || transferData.id || transactionId),
      reference: transferData.reference || reference || transactionId,
      status,
      providerStatus: transferData.status,
      rail: "PAYSTACK",
      amount: typeof transferData.amount === "number" ? fromMinorUnits(transferData.amount, currency) : 0,
      currency,
      fee: typeof transferData.fee === "number" ? fromMinorUnits(transferData.fee, currency) : void 0,
      error: status === "FAILED" ? transferData.failures || res.message : void 0,
      rawResponse: res
    };
  }
  async getBalances() {
    const res = await this.request("/balance", { method: "GET" });
    const rows = Array.isArray(res.data) ? res.data : [];
    return rows.map((row) => {
      const currency = String(row.currency || "NGN").toUpperCase();
      return {
        rail: "PAYSTACK",
        currency,
        available: typeof row.balance === "number" ? fromMinorUnits(row.balance, currency) : 0
      };
    });
  }
  async exportSettlements(params) {
    const query = new URLSearchParams({
      from: params.from.toISOString(),
      to: params.to.toISOString(),
      perPage: String(Math.min(Math.max(params.limit ?? 100, 1), 100))
    });
    const res = await this.request(`/transfer?${query.toString()}`, { method: "GET" });
    const rows = Array.isArray(res.data) ? res.data : [];
    return rows.map((row) => {
      const currency = String(row.currency || "NGN").toUpperCase();
      return {
        rail: "PAYSTACK",
        transactionId: String(row.transfer_code || row.id || ""),
        reference: String(row.reference || row.transfer_code || row.id || ""),
        status: normalizePaystackStatus(row.status),
        providerStatus: row.status,
        amount: typeof row.amount === "number" ? fromMinorUnits(row.amount, currency) : 0,
        currency,
        fee: typeof row.fee === "number" ? fromMinorUnits(row.fee, currency) : void 0,
        createdAt: row.createdAt ? new Date(row.createdAt) : void 0
      };
    });
  }
  verifyWebhook(rawBody, signature) {
    const secret = this.#webhookSecret || this.#secretKey;
    const expected = import_crypto3.default.createHmac("sha512", secret).update(rawBody).digest("hex");
    if (!constantTimeHexEqual(signature, expected)) {
      throw new Error("Invalid Paystack webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const eventType = String(payload.event || "");
    const data = payload.data || {};
    const rawStatus = data.status || (eventType === "transfer.success" ? "success" : eventType === "transfer.failed" || eventType === "transfer.reversed" ? "failed" : "pending");
    const status = normalizePaystackStatus(rawStatus);
    const currency = String(data.currency || "NGN").toUpperCase();
    return {
      rail: "PAYSTACK",
      eventType,
      transactionId: String(data.transfer_code || data.id || ""),
      reference: String(data.reference || ""),
      status,
      providerStatus: rawStatus,
      amount: typeof data.amount === "number" ? fromMinorUnits(data.amount, currency) : 0,
      currency,
      fee: typeof data.fee === "number" ? fromMinorUnits(data.fee, currency) : void 0,
      error: status === "FAILED" ? data.reason || data.failures || "Paystack transfer failed" : void 0,
      rawPayload: payload
    };
  }
};

// src/adapters/pawapay.adapter.ts
var import_crypto4 = __toESM(require("crypto"));
function normalizePawaPayStatus(rawStatus) {
  if (!rawStatus) return "PENDING";
  switch (rawStatus.toUpperCase()) {
    case "COMPLETED":
    case "SUCCESSFUL":
      return "SUCCESSFUL";
    case "FAILED":
    case "REJECTED":
    case "CANCELLED":
      return "FAILED";
    default:
      return "PENDING";
  }
}
function resolvePawaPayCorrespondent(network, currency) {
  const key = `${network.toUpperCase()}_${currency.toUpperCase()}`;
  const map = {
    MPESA_KES: "MPESA_KEN",
    MTN_GHS: "MTN_MOMO_GHA",
    VODAFONE_GHS: "VODAFONE_GHA",
    AIRTEL_GHS: "AIRTELTIGO_GHA",
    MTN_UGX: "MTN_MOMO_UGA",
    AIRTEL_UGX: "AIRTEL_OAPI_UGA",
    MTN_RWF: "MTN_MOMO_RWA",
    AIRTEL_RWF: "AIRTEL_OAPI_RWA",
    AIRTEL_TZS: "AIRTEL_TZA",
    ORANGE_XOF: "ORANGE_CIV",
    MTN_XOF: "MTN_MOMO_CIV",
    WAVE_XOF: "WAVE_SEN"
  };
  return map[key] || `${network.toUpperCase()}_${currency.toUpperCase()}`;
}
var PawaPayAdapter = class {
  #apiToken;
  #baseUrl;
  #webhookSecret;
  #timeoutMs;
  constructor(apiToken, baseUrl, webhookSecret, timeoutMs = 3e4) {
    if (!apiToken) throw new Error("PawaPay apiToken is required");
    this.#apiToken = apiToken;
    this.#baseUrl = sanitizeBaseUrl(baseUrl, "https://api.pawapay.io");
    this.#webhookSecret = webhookSecret;
    this.#timeoutMs = timeoutMs;
  }
  async request(endpoint, options = {}, isMutatingDisburse = false) {
    const url = `${this.#baseUrl}${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.#apiToken}`,
      ...options.headers
    };
    if (options.method && options.method.toUpperCase() !== "GET" && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetchWithTimeout(
      url,
      { ...options, headers },
      this.#timeoutMs,
      "PAWAPAY",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok) {
      const status = res.status || 500;
      throw new PayoutProviderError({
        message: data?.failureReason?.failureMessage || data?.message || `PawaPay request failed with status ${status}`,
        rail: "PAWAPAY",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async disburse(params) {
    if (!params.mobileMoneyDetails) {
      throw new Error("mobileMoneyDetails is required for PawaPay disbursements");
    }
    const currency = params.currency.toUpperCase();
    const correspondent = params.metadata?.correspondent || resolvePawaPayCorrespondent(params.mobileMoneyDetails.network, currency);
    const payoutId = toDeterministicUuid(params.reference);
    const payload = {
      payoutId,
      amount: String(params.amount),
      currency,
      correspondent,
      recipient: {
        type: "MSISDN",
        address: {
          value: normalizeMsisdn(params.mobileMoneyDetails.phone, currency)
        }
      },
      customerTimestamp: (/* @__PURE__ */ new Date()).toISOString(),
      statementDescription: (params.narration || "Marketplace payout").slice(0, 22)
    };
    const data = await this.request(
      "/payouts",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      true
    );
    const rawStatus = data.status || "ACCEPTED";
    const status = normalizePawaPayStatus(rawStatus);
    const errMsg = data.rejectionReason?.rejectionMessage || data.failureReason?.failureMessage;
    return {
      success: status !== "FAILED",
      transactionId: String(data.payoutId || payoutId),
      reference: params.reference,
      status,
      providerStatus: rawStatus,
      rail: "PAWAPAY",
      amount: params.amount,
      currency,
      error: status === "FAILED" ? errMsg || "PawaPay payout rejected" : void 0,
      rawResponse: data
    };
  }
  async getPayoutStatus(transactionId, reference) {
    const lookupId = reference ? toDeterministicUuid(reference) : transactionId;
    const safeId = validateSafeIdentifier(lookupId, "payoutId");
    const raw = await this.request(`/payouts/${safeId}`, { method: "GET" });
    const data = Array.isArray(raw) ? raw[0] || {} : raw.data || raw;
    const status = normalizePawaPayStatus(data.status);
    return {
      success: status !== "FAILED",
      transactionId: String(data.payoutId || lookupId),
      reference: reference || String(data.payoutId || transactionId),
      status,
      providerStatus: data.status,
      rail: "PAWAPAY",
      amount: data.amount ? Number(data.amount) : 0,
      currency: String(data.currency || "").toUpperCase(),
      error: status === "FAILED" ? data.failureReason?.failureMessage || "PawaPay payout failed" : void 0,
      rawResponse: raw
    };
  }
  async getBalances() {
    const res = await this.request("/wallets/balances", { method: "GET" });
    const rows = Array.isArray(res.balances) ? res.balances : Array.isArray(res) ? res : [];
    return rows.map((row) => ({
      rail: "PAWAPAY",
      currency: String(row.currency || "").toUpperCase(),
      available: Number(row.balance ?? row.availableBalance ?? 0)
    }));
  }
  verifyWebhook(rawBody, signature) {
    if (!this.#webhookSecret) {
      throw new Error("PawaPay webhookSecret is required to verify webhooks");
    }
    const expected = import_crypto4.default.createHmac("sha256", this.#webhookSecret).update(rawBody).digest("hex");
    if (!constantTimeHexEqual(signature, expected)) {
      throw new Error("Invalid PawaPay webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const status = normalizePawaPayStatus(payload.status);
    return {
      rail: "PAWAPAY",
      eventType: `payout.${String(payload.status || "updated").toLowerCase()}`,
      transactionId: String(payload.payoutId || ""),
      reference: String(payload.payoutId || ""),
      status,
      providerStatus: payload.status,
      amount: payload.amount ? Number(payload.amount) : 0,
      currency: String(payload.currency || "").toUpperCase(),
      fee: payload.fee !== void 0 ? Number(payload.fee) : void 0,
      error: status === "FAILED" ? payload.failureReason?.failureMessage || "PawaPay payout failed" : void 0,
      rawPayload: payload
    };
  }
};

// src/adapters/yellowcard.adapter.ts
var import_crypto5 = __toESM(require("crypto"));
function normalizeYellowCardStatus(rawStatus) {
  if (!rawStatus) return "PENDING";
  switch (rawStatus.toLowerCase()) {
    case "complete":
    case "completed":
    case "settled":
    case "successful":
      return "SUCCESSFUL";
    case "failed":
    case "cancelled":
    case "canceled":
    case "rejected":
    case "expired":
      return "FAILED";
    default:
      return "PENDING";
  }
}
var YellowCardAdapter = class {
  #apiKey;
  #secretKey;
  #baseUrl;
  #webhookSecret;
  #timeoutMs;
  constructor(apiKey, secretKey, baseUrl, webhookSecret, timeoutMs = 3e4) {
    if (!apiKey || !secretKey) {
      throw new Error("Yellow Card apiKey and secretKey are required");
    }
    this.#apiKey = apiKey;
    this.#secretKey = secretKey;
    this.#baseUrl = sanitizeBaseUrl(baseUrl, "https://api.yellowcard.io");
    this.#webhookSecret = webhookSecret;
    this.#timeoutMs = timeoutMs;
  }
  buildAuthHeaders(method, path, body) {
    const timestamp = (/* @__PURE__ */ new Date()).toISOString();
    const upperMethod = method.toUpperCase();
    const hmac = import_crypto5.default.createHmac("sha256", this.#secretKey);
    hmac.update(timestamp);
    hmac.update(path);
    hmac.update(upperMethod);
    if (body) {
      const bodyHash = import_crypto5.default.createHash("sha256").update(body).digest("base64");
      hmac.update(bodyHash);
    }
    const signature = hmac.digest("base64");
    return {
      "X-YC-Timestamp": timestamp,
      Authorization: `YcHmacV1 ${this.#apiKey}:${signature}`
    };
  }
  async request(path, method, bodyObj, isMutatingDisburse = false) {
    const body = bodyObj ? JSON.stringify(bodyObj) : void 0;
    const headers = {
      ...this.buildAuthHeaders(method, path, body),
      ...body ? { "Content-Type": "application/json" } : {}
    };
    const res = await fetchWithTimeout(
      `${this.#baseUrl}${path}`,
      { method, headers, body },
      this.#timeoutMs,
      "YELLOW_CARD",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok) {
      const status = res.status || 500;
      throw new PayoutProviderError({
        message: data?.message || data?.error || `Yellow Card request failed with status ${status}`,
        rail: "YELLOW_CARD",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async disburse(params) {
    if (!params.bankDetails && !params.mobileMoneyDetails) {
      throw new Error(
        "Either bankDetails or mobileMoneyDetails is required for Yellow Card disbursements"
      );
    }
    const currency = params.currency.toUpperCase();
    const resolvedBank = params.bankDetails ? resolveProviderCode(params.bankDetails.bankCode, currency, "YELLOW_CARD", false) : "";
    const destination = params.bankDetails ? {
      accountType: "bank",
      accountNumber: params.bankDetails.accountNumber,
      accountName: params.bankDetails.accountName || params.bankDetails.accountNumber,
      accountBank: resolvedBank,
      networkId: params.metadata?.networkId || resolvedBank
    } : {
      accountType: "momo",
      accountNumber: normalizeMsisdn(params.mobileMoneyDetails.phone, currency),
      networkId: params.metadata?.networkId || resolveProviderCode(params.mobileMoneyDetails.network, currency, "YELLOW_CARD", true)
    };
    const payload = {
      sequenceId: params.reference,
      channelId: params.metadata?.channelId || `${currency}_PAYOUT`,
      localAmount: params.amount,
      currency,
      reason: params.narration || "Marketplace disbursement",
      destination,
      forceAccept: true
    };
    const data = await this.request("/business/payments", "POST", payload, true);
    const status = normalizeYellowCardStatus(data.status);
    return {
      success: status !== "FAILED",
      transactionId: String(data.id || params.reference),
      reference: String(data.sequenceId || params.reference),
      status,
      providerStatus: data.status,
      rail: "YELLOW_CARD",
      amount: params.amount,
      currency,
      error: status === "FAILED" ? data.failureReason || data.message || "Yellow Card payout failed" : void 0,
      rawResponse: data
    };
  }
  async getPayoutStatus(transactionId, reference) {
    const path = reference ? `/business/payments/sequence-id/${validateSafeIdentifier(reference, "reference")}` : `/business/payments/${validateSafeIdentifier(transactionId, "transactionId")}`;
    const data = await this.request(path, "GET");
    const status = normalizeYellowCardStatus(data.status);
    return {
      success: status !== "FAILED",
      transactionId: String(data.id || transactionId),
      reference: String(data.sequenceId || reference || transactionId),
      status,
      providerStatus: data.status,
      rail: "YELLOW_CARD",
      amount: Number(data.localAmount ?? data.amount ?? 0),
      currency: String(data.currency || "").toUpperCase(),
      error: status === "FAILED" ? data.failureReason || "Yellow Card payout failed" : void 0,
      rawResponse: data
    };
  }
  async getBalances() {
    const res = await this.request("/business/account", "GET");
    const accounts = Array.isArray(res.accounts) ? res.accounts : Array.isArray(res.balances) ? res.balances : [res];
    return accounts.filter((row) => row && (row.currency || row.code)).map((row) => ({
      rail: "YELLOW_CARD",
      currency: String(row.currency || row.code || "").toUpperCase(),
      available: Number(row.availableBalance ?? row.balance ?? 0),
      pending: row.pendingBalance !== void 0 ? Number(row.pendingBalance) : void 0
    }));
  }
  async exportSettlements(params) {
    const query = new URLSearchParams({
      startDate: params.from.toISOString(),
      endDate: params.to.toISOString()
    });
    const res = await this.request(`/business/payments?${query.toString()}`, "GET");
    const rows = Array.isArray(res.payments) ? res.payments : Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
    return rows.map((row) => ({
      rail: "YELLOW_CARD",
      transactionId: String(row.id || ""),
      reference: String(row.sequenceId || row.reference || row.id || ""),
      status: normalizeYellowCardStatus(row.status),
      providerStatus: row.status,
      amount: Number(row.localAmount ?? row.amount ?? 0),
      currency: String(row.currency || "").toUpperCase(),
      fee: row.fee !== void 0 ? Number(row.fee) : row.serviceFee !== void 0 ? Number(row.serviceFee) : void 0,
      createdAt: row.createdAt ? new Date(row.createdAt) : void 0
    }));
  }
  verifyWebhook(rawBody, signature) {
    const secret = this.#webhookSecret || this.#secretKey;
    const expected = import_crypto5.default.createHmac("sha256", secret).update(rawBody).digest("base64");
    if (!constantTimeStringEqual(signature, expected)) {
      throw new Error("Invalid Yellow Card webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const status = normalizeYellowCardStatus(payload.status);
    return {
      rail: "YELLOW_CARD",
      eventType: String(
        payload.event || `payment.${String(payload.status || "updated").toLowerCase()}`
      ),
      transactionId: String(payload.id || ""),
      reference: String(payload.sequenceId || payload.reference || ""),
      status,
      providerStatus: payload.status,
      amount: Number(payload.localAmount ?? payload.amount ?? 0),
      currency: String(payload.currency || "").toUpperCase(),
      fee: payload.fee !== void 0 ? Number(payload.fee) : payload.serviceFee !== void 0 ? Number(payload.serviceFee) : void 0,
      error: status === "FAILED" ? payload.failureReason || "Yellow Card payout failed" : void 0,
      rawPayload: payload
    };
  }
};

// src/adapters/mpesa.adapter.ts
var MpesaDarajaAdapter = class {
  #config;
  #securityCredential;
  #baseUrl;
  #timeoutMs;
  #cachedToken;
  #tokenExpiresAt = 0;
  constructor(config, timeoutMs = 3e4) {
    if (!config.consumerKey || !config.consumerSecret) {
      throw new Error("M-Pesa Daraja consumerKey and consumerSecret are required");
    }
    const credential = config.securityCredential || (config.initiatorPassword && config.certificatePem ? encryptMpesaInitiatorPassword(config.initiatorPassword, config.certificatePem) : "");
    if (!credential) {
      throw new Error(
        "M-Pesa Daraja requires either securityCredential or both initiatorPassword and certificatePem"
      );
    }
    this.#config = { ...config };
    this.#securityCredential = credential;
    this.#baseUrl = sanitizeBaseUrl(config.baseUrl, "https://api.safaricom.co.ke");
    this.#timeoutMs = timeoutMs;
  }
  async getAccessToken() {
    if (this.#cachedToken && Date.now() < this.#tokenExpiresAt) {
      return this.#cachedToken;
    }
    const basic = Buffer.from(
      `${this.#config.consumerKey}:${this.#config.consumerSecret}`
    ).toString("base64");
    const res = await fetchWithTimeout(
      `${this.#baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: "GET",
        headers: { Authorization: `Basic ${basic}` }
      },
      this.#timeoutMs,
      "MPESA_DARAJA",
      false
    );
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new PayoutProviderError({
        message: data?.errorMessage || `M-Pesa OAuth failed with status ${res.status}`,
        rail: "MPESA_DARAJA",
        statusCode: res.status || 401,
        isAmbiguous: false
      });
    }
    this.#cachedToken = data.access_token;
    const expiresInSec = Number(data.expires_in || 3500);
    this.#tokenExpiresAt = Date.now() + Math.max(expiresInSec - 60, 60) * 1e3;
    return data.access_token;
  }
  async request(path, body, isMutatingDisburse = false) {
    const token = await this.getAccessToken();
    const res = await fetchWithTimeout(
      `${this.#baseUrl}${path}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      },
      this.#timeoutMs,
      "MPESA_DARAJA",
      isMutatingDisburse
    );
    const data = await res.json();
    if (!res.ok || data.ResponseCode && data.ResponseCode !== "0") {
      const status = res.status || (res.ok ? 400 : 500);
      throw new PayoutProviderError({
        message: data?.errorMessage || data?.ResponseDescription || `M-Pesa Daraja request failed with status ${status}`,
        rail: "MPESA_DARAJA",
        statusCode: status,
        isAmbiguous: isMutatingDisburse && !res.ok && isHttpStatusAmbiguous(status)
      });
    }
    return data;
  }
  async disburse(params) {
    if (!params.mobileMoneyDetails) {
      throw new Error("mobileMoneyDetails is required for M-Pesa Daraja disbursements");
    }
    const msisdn = normalizeMsisdn(params.mobileMoneyDetails.phone, params.currency || "KES");
    const data = await this.request(
      "/mpesa/b2c/v3/paymentrequest",
      {
        OriginatorConversationID: params.reference,
        InitiatorName: this.#config.initiatorName,
        SecurityCredential: this.#securityCredential,
        CommandID: params.metadata?.commandId || "BusinessPayment",
        Amount: Math.round(params.amount),
        PartyA: this.#config.shortCode,
        PartyB: msisdn,
        Remarks: params.narration || "Marketplace payout",
        QueueTimeOutURL: this.#config.queueTimeoutUrl,
        ResultURL: this.#config.resultUrl,
        Occasion: params.reference
      },
      true
    );
    return {
      success: true,
      transactionId: String(
        data.ConversationID || data.OriginatorConversationID || params.reference
      ),
      reference: String(data.OriginatorConversationID || params.reference),
      status: "PENDING",
      providerStatus: "ACCEPTED",
      rail: "MPESA_DARAJA",
      amount: params.amount,
      currency: params.currency.toUpperCase(),
      rawResponse: data
    };
  }
  async getPayoutStatus(transactionId, reference) {
    const data = await this.request("/mpesa/transactionstatus/v1/query", {
      Initiator: this.#config.initiatorName,
      SecurityCredential: this.#securityCredential,
      CommandID: "TransactionStatusQuery",
      TransactionID: transactionId,
      OriginatorConversationID: reference || transactionId,
      PartyA: this.#config.shortCode,
      IdentifierType: "4",
      ResultURL: this.#config.resultUrl,
      QueueTimeOutURL: this.#config.queueTimeoutUrl,
      Remarks: "Payout status check",
      Occasion: reference || transactionId
    });
    return {
      success: true,
      transactionId: String(data.ConversationID || transactionId),
      reference: String(data.OriginatorConversationID || reference || transactionId),
      status: "PENDING",
      providerStatus: "QUERY_ACCEPTED",
      rail: "MPESA_DARAJA",
      amount: 0,
      currency: "KES",
      rawResponse: data
    };
  }
  async getBalances() {
    const data = await this.request("/mpesa/accountbalance/v1/query", {
      Initiator: this.#config.initiatorName,
      SecurityCredential: this.#securityCredential,
      CommandID: "AccountBalance",
      PartyA: this.#config.shortCode,
      IdentifierType: "4",
      Remarks: "Float balance check",
      QueueTimeOutURL: this.#config.queueTimeoutUrl,
      ResultURL: this.#config.resultUrl
    });
    if (typeof data.availableBalance === "number") {
      return [
        {
          rail: "MPESA_DARAJA",
          currency: String(data.currency || "KES").toUpperCase(),
          available: data.availableBalance
        }
      ];
    }
    return [];
  }
  verifyWebhook(rawBody, signature) {
    if (!this.#config.webhookSecret) {
      throw new Error("M-Pesa Daraja webhookSecret is required to verify webhooks");
    }
    if (!constantTimeStringEqual(signature, this.#config.webhookSecret)) {
      throw new Error("Invalid M-Pesa Daraja webhook signature");
    }
    const payload = JSON.parse(rawBody);
    const result = payload.Result || payload;
    const resultDesc = String(result.ResultDesc || "");
    const rawCode = result.ResultCode;
    const resultCode = rawCode !== void 0 ? Number(rawCode) : -1;
    const isQueueTimeout = Boolean(payload.QueueTimeout) || resultCode === 1037 || /queue\s*time\s*out|timed\s*out/i.test(resultDesc);
    const status = resultCode === 0 && !isQueueTimeout ? "SUCCESSFUL" : "FAILED";
    const eventType = isQueueTimeout ? "b2c.result.timeout" : status === "SUCCESSFUL" ? "b2c.result.success" : "b2c.result.failed";
    const providerStatus = isQueueTimeout ? "QUEUE_TIMEOUT" : String(rawCode ?? "");
    let amount = 0;
    let fee;
    const params = result.ResultParameters?.ResultParameter || [];
    for (const p of params) {
      if (p.Key === "TransactionAmount") {
        amount = Number(p.Value || 0);
      } else if (p.Key === "B2CChargesPaidAccountAvailableFunds" || p.Key === "TransactionCharge") {
        if (p.Key === "TransactionCharge") {
          fee = Number(p.Value || 0);
        }
      }
    }
    return {
      rail: "MPESA_DARAJA",
      eventType,
      transactionId: String(result.TransactionID || result.ConversationID || ""),
      reference: String(result.OriginatorConversationID || result.TransactionID || ""),
      status,
      providerStatus,
      amount,
      currency: "KES",
      fee,
      error: status === "FAILED" ? resultDesc || (isQueueTimeout ? "M-Pesa B2C queue timeout" : "M-Pesa B2C payout failed") : void 0,
      rawPayload: payload
    };
  }
};

// src/engine.ts
var AFRICAN_CURRENCIES = /* @__PURE__ */ new Set(["NGN", "KES", "GHS", "UGX", "TZS", "RWF", "XOF", "XAF", "ZAR"]);
var REFERENCE_LOOKUP_RAILS = /* @__PURE__ */ new Set(["PAYSTACK", "PAWAPAY", "YELLOW_CARD"]);
function computeDisburseFingerprint(params) {
  const currency = params.currency.toUpperCase();
  const minor = toMinorUnits(params.amount, currency);
  const dest = params.stripeAccountId ? `stripe:${params.stripeAccountId}` : params.bankDetails ? `bank:${params.bankDetails.bankCode}:${params.bankDetails.accountNumber}` : params.mobileMoneyDetails ? `momo:${params.mobileMoneyDetails.network}:${params.mobileMoneyDetails.phone}` : "default";
  return `${currency}:${minor}:${dest}`;
}
var OmniPayoutEngine = class {
  #stripe;
  #flutterwave;
  #paystack;
  #pawapay;
  #yellowCard;
  #mpesaDaraja;
  #health;
  #retryConfig;
  #routingRules;
  #railLimits;
  #idempotencyStore;
  #idempotencyTtlMs;
  #webhookStore;
  #webhookDedup;
  #onTelemetry;
  #balanceCacheTtlMs;
  #balanceCache = /* @__PURE__ */ new Map();
  #inFlight = /* @__PURE__ */ new Map();
  constructor(config) {
    const defaultTimeoutMs = config.timeoutMs && config.timeoutMs > 0 ? config.timeoutMs : 3e4;
    if (config.stripe?.secretKey) {
      this.#stripe = new StripeConnectAdapter(
        config.stripe.secretKey,
        config.stripe.webhookSecret,
        config.stripe.timeoutMs ?? defaultTimeoutMs,
        config.stripe.webhookToleranceSec
      );
    }
    if (config.flutterwave?.secretKey) {
      this.#flutterwave = new FlutterwaveAdapter(
        config.flutterwave.secretKey,
        config.flutterwave.webhookSecret,
        config.flutterwave.timeoutMs ?? defaultTimeoutMs
      );
    }
    if (config.paystack?.secretKey) {
      this.#paystack = new PaystackAdapter(
        config.paystack.secretKey,
        config.paystack.webhookSecret,
        config.paystack.timeoutMs ?? defaultTimeoutMs
      );
    }
    if (config.pawapay?.apiToken) {
      this.#pawapay = new PawaPayAdapter(
        config.pawapay.apiToken,
        config.pawapay.baseUrl,
        config.pawapay.webhookSecret,
        config.pawapay.timeoutMs ?? defaultTimeoutMs
      );
    }
    if (config.yellowCard?.apiKey && config.yellowCard?.secretKey) {
      this.#yellowCard = new YellowCardAdapter(
        config.yellowCard.apiKey,
        config.yellowCard.secretKey,
        config.yellowCard.baseUrl,
        config.yellowCard.webhookSecret,
        config.yellowCard.timeoutMs ?? defaultTimeoutMs
      );
    }
    if (config.mpesaDaraja?.consumerKey && config.mpesaDaraja?.consumerSecret) {
      this.#mpesaDaraja = new MpesaDarajaAdapter(
        config.mpesaDaraja,
        config.mpesaDaraja.timeoutMs ?? defaultTimeoutMs
      );
    }
    this.#health = new RailHealthTracker(config.health);
    this.#retryConfig = config.retry;
    this.#routingRules = config.routingRules ? [...config.routingRules] : [];
    this.#railLimits = config.railLimits ? { ...config.railLimits } : {};
    this.#idempotencyStore = config.idempotencyStore;
    this.#idempotencyTtlMs = config.idempotencyTtlMs ?? 864e5;
    this.#webhookStore = config.webhookStore;
    this.#webhookDedup = config.webhookDeduplication;
    this.#onTelemetry = config.onTelemetry;
    this.#balanceCacheTtlMs = config.balanceCacheTtlMs ?? 0;
  }
  emit(event) {
    try {
      this.#onTelemetry?.(event);
    } catch {
    }
  }
  getConfiguredRails() {
    const rails = [];
    if (this.#stripe) rails.push("STRIPE_CONNECT");
    if (this.#flutterwave) rails.push("FLUTTERWAVE");
    if (this.#paystack) rails.push("PAYSTACK");
    if (this.#pawapay) rails.push("PAWAPAY");
    if (this.#yellowCard) rails.push("YELLOW_CARD");
    if (this.#mpesaDaraja) rails.push("MPESA_DARAJA");
    return rails;
  }
  /**
   * Evaluates smart routing rules (by country, currency, amount limits, and provider fees)
   * and returns the ordered candidate rail chain `[primary, ...fallbacks]`.
   */
  resolveRoute(params) {
    const currency = params.currency.toUpperCase();
    const country = (params.country || CURRENCY_COUNTRIES[currency] || "").toUpperCase();
    if (!params.rail && this.#routingRules.length > 0) {
      for (const rule of this.#routingRules) {
        if (rule.currencies && rule.currencies.length > 0 && !rule.currencies.some((c) => c.toUpperCase() === currency)) {
          continue;
        }
        if (rule.countries && rule.countries.length > 0 && (!country || !rule.countries.some((c) => c.toUpperCase() === country))) {
          continue;
        }
        if (rule.minAmount !== void 0 && params.amount < rule.minAmount) {
          continue;
        }
        if (rule.maxAmount !== void 0 && params.amount > rule.maxAmount) {
          continue;
        }
        if (rule.rails.length > 0) {
          const ordered = [...rule.rails];
          const strategy = rule.strategy ?? (rule.fees ? "lowest_fee" : "priority");
          if (strategy === "lowest_fee" && rule.fees) {
            const fees = rule.fees;
            ordered.sort((a, b) => {
              const fa = fees[a];
              const fb = fees[b];
              const costA = fa ? (fa.flat ?? 0) + params.amount * (fa.percent ?? 0) / 100 : Number.MAX_SAFE_INTEGER;
              const costB = fb ? (fb.flat ?? 0) + params.amount * (fb.percent ?? 0) / 100 : Number.MAX_SAFE_INTEGER;
              return costA - costB;
            });
          } else if (strategy === "health_first") {
            const stateRank = (s) => s === "CLOSED" ? 0 : s === "HALF_OPEN" ? 1 : 2;
            ordered.sort((a, b) => {
              const ha = this.#health.getHealth(a);
              const hb = this.#health.getHealth(b);
              const rankDiff = stateRank(ha.state) - stateRank(hb.state);
              if (rankDiff !== 0) return rankDiff;
              return ha.avgLatencyMs - hb.avgLatencyMs;
            });
          }
          for (const fb of params.fallbackRails || []) {
            if (!ordered.includes(fb)) ordered.push(fb);
          }
          return ordered;
        }
      }
    }
    let primary;
    if (params.rail) {
      primary = params.rail;
    } else if (params.stripeAccountId) {
      primary = "STRIPE_CONNECT";
    } else if (params.mobileMoneyDetails) {
      if (this.#flutterwave) primary = "FLUTTERWAVE";
      else if (currency === "KES" && params.mobileMoneyDetails.network === "MPESA" && this.#mpesaDaraja) {
        primary = "MPESA_DARAJA";
      } else if (this.#pawapay) primary = "PAWAPAY";
      else if (this.#yellowCard) primary = "YELLOW_CARD";
      else if (this.#paystack) primary = "PAYSTACK";
      else primary = "FLUTTERWAVE";
    } else if (params.bankDetails || AFRICAN_CURRENCIES.has(currency)) {
      if (this.#flutterwave) primary = "FLUTTERWAVE";
      else if (this.#paystack) primary = "PAYSTACK";
      else if (this.#yellowCard) primary = "YELLOW_CARD";
      else primary = "FLUTTERWAVE";
    } else {
      primary = "STRIPE_CONNECT";
    }
    const candidates = [primary];
    for (const fb of params.fallbackRails || []) {
      if (!candidates.includes(fb)) {
        candidates.push(fb);
      }
    }
    return candidates;
  }
  /**
   * Resolves the primary payout rail for the given disbursement parameters.
   */
  resolveRail(params) {
    return this.resolveRoute(params)[0];
  }
  async disburseOnRail(rail, params) {
    if (rail === "STRIPE_CONNECT") {
      if (!this.#stripe) {
        throw new Error("Stripe Connect provider is not configured (missing secretKey)");
      }
      return this.#stripe.disburse(params);
    }
    if (rail === "FLUTTERWAVE") {
      if (!this.#flutterwave) {
        throw new Error("Flutterwave provider is not configured (missing secretKey)");
      }
      return this.#flutterwave.disburse(params);
    }
    if (rail === "PAYSTACK") {
      if (!this.#paystack) {
        throw new Error("Paystack provider is not configured (missing secretKey)");
      }
      return this.#paystack.disburse(params);
    }
    if (rail === "PAWAPAY") {
      if (!this.#pawapay) {
        throw new Error("PawaPay provider is not configured (missing apiToken)");
      }
      return this.#pawapay.disburse(params);
    }
    if (rail === "YELLOW_CARD") {
      if (!this.#yellowCard) {
        throw new Error("Yellow Card provider is not configured (missing apiKey/secretKey)");
      }
      return this.#yellowCard.disburse(params);
    }
    if (rail === "MPESA_DARAJA") {
      if (!this.#mpesaDaraja) {
        throw new Error("M-Pesa Daraja provider is not configured (missing consumerKey/consumerSecret)");
      }
      return this.#mpesaDaraja.disburse(params);
    }
    throw new Error(`Unsupported payout rail: ${rail}`);
  }
  /**
   * Unified disbursement method with concurrent singleflight deduplication, optional pluggable
   * `IdempotencyStore`, smart routing, half-open circuit breakers, retry backoff, and timeout-safe failover.
   */
  async disburse(params) {
    validateDisburseInputs(params.amount, params.currency, params.reference);
    const refKey = params.reference.trim();
    const fingerprint = computeDisburseFingerprint(params);
    const active = this.#inFlight.get(refKey);
    if (active) {
      if (active.fingerprint !== fingerprint) {
        throw new PayoutProviderError({
          message: `Idempotency conflict: reference "${refKey}" is already in flight with different parameters`,
          rail: this.resolveRail(params),
          code: "IDEMPOTENCY_CONFLICT",
          isAmbiguous: false,
          retryable: false
        });
      }
      return active.promise;
    }
    const promise = this.executeDisbursePipeline(params, refKey, fingerprint);
    this.#inFlight.set(refKey, { fingerprint, promise });
    try {
      return await promise;
    } finally {
      this.#inFlight.delete(refKey);
    }
  }
  async executeDisbursePipeline(params, refKey, fingerprint) {
    if (this.#idempotencyStore) {
      const existing = await this.#idempotencyStore.get(refKey);
      if (existing) {
        if (existing.fingerprint !== fingerprint) {
          throw new PayoutProviderError({
            message: `Idempotency conflict: reference "${refKey}" was previously used with different parameters`,
            rail: this.resolveRail(params),
            code: "IDEMPOTENCY_CONFLICT",
            isAmbiguous: false,
            retryable: false
          });
        }
        if (existing.result) {
          return existing.result;
        }
        if (existing.state === "IN_PROGRESS") {
          throw new PayoutProviderError({
            message: `Payout "${refKey}" is currently in progress on another instance`,
            rail: existing.rail || this.resolveRail(params),
            code: "IN_PROGRESS",
            isAmbiguous: false,
            retryable: true
          });
        }
        if (existing.state === "AMBIGUOUS" && !params.allowUnsafeTimeoutFailover) {
          const origRail = existing.rail || this.resolveRail(params);
          if (REFERENCE_LOOKUP_RAILS.has(origRail)) {
            try {
              const reconciled = await this.getPayoutStatus({
                transactionId: refKey,
                reference: refKey,
                rail: origRail
              });
              if (reconciled.status !== "FAILED") {
                await this.#idempotencyStore.set(
                  refKey,
                  { fingerprint, state: "COMPLETED", rail: origRail, updatedAt: Date.now(), result: reconciled },
                  this.#idempotencyTtlMs
                );
                this.emit({
                  type: "ambiguous.resolved",
                  rail: origRail,
                  reference: refKey,
                  message: `Auto-resolved AMBIGUOUS payout via provider status lookup: ${reconciled.status}`
                });
                return reconciled;
              }
            } catch (statusErr) {
              if (!(statusErr instanceof PayoutProviderError && statusErr.statusCode === 404)) {
                this.emit({
                  type: "disburse.ambiguous",
                  rail: origRail,
                  reference: refKey,
                  errorCode: "AMBIGUOUS_TIMEOUT",
                  message: "Prior instance left payout in AMBIGUOUS state; manual resolution or reconciliation required"
                });
                throw new PayoutAmbiguousError(origRail, refKey, "prior instance left payout in AMBIGUOUS state");
              }
            }
          } else {
            this.emit({
              type: "disburse.ambiguous",
              rail: origRail,
              reference: refKey,
              errorCode: "AMBIGUOUS_TIMEOUT",
              message: "Prior instance left payout in AMBIGUOUS state; manual resolution or reconciliation required"
            });
            throw new PayoutAmbiguousError(origRail, refKey, "prior instance left payout in AMBIGUOUS state");
          }
        }
      }
    }
    const candidateRails = this.resolveRoute(params);
    const primaryRail = candidateRails[0];
    const attemptedRails = [];
    let lastError;
    let lastFailedResult;
    const currency = params.currency.toUpperCase();
    for (let i = 0; i < candidateRails.length; i++) {
      const rail = candidateRails[i];
      const hasFallback = i < candidateRails.length - 1;
      const limit = this.#railLimits[rail];
      if (limit) {
        if (limit.minAmount !== void 0 && params.amount < limit.minAmount || limit.maxAmount !== void 0 && params.amount > limit.maxAmount) {
          const limitErr = new PayoutProviderError({
            message: `Amount ${params.amount} ${currency} is outside configured limits for ${rail}`,
            rail,
            code: "LIMIT_EXCEEDED",
            isAmbiguous: false,
            retryable: false
          });
          lastError = limitErr;
          if (hasFallback) continue;
          throw limitErr;
        }
      }
      const prevState = this.#health.getHealth(rail).state;
      if (!this.#health.tryAcquire(rail) && hasFallback) {
        lastError = new PayoutProviderError({
          message: `Rail ${rail} circuit breaker is open (unhealthy)`,
          rail,
          code: "PROVIDER_DOWN",
          isAmbiguous: false,
          retryable: false
        });
        continue;
      }
      attemptedRails.push(rail);
      if (params.checkBalanceBeforeDisburse) {
        try {
          const balances = await this.getBalances(rail);
          const match = balances.find((b) => b.currency === currency);
          if (match && match.available < params.amount) {
            const insufficientErr = new PayoutProviderError({
              message: `Insufficient ${currency} balance on ${rail}: available ${match.available}, required ${params.amount}`,
              rail,
              code: "INSUFFICIENT_FLOAT",
              isAmbiguous: false,
              retryable: false
            });
            lastError = insufficientErr;
            if (hasFallback) continue;
            throw insufficientErr;
          }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          if (hasFallback) continue;
          throw lastError;
        }
      }
      if (this.#idempotencyStore) {
        await this.#idempotencyStore.set(
          refKey,
          { fingerprint, state: "IN_PROGRESS", rail, updatedAt: Date.now() },
          this.#idempotencyTtlMs
        );
      }
      const startMs = Date.now();
      try {
        const result = await withRetry(
          () => this.disburseOnRail(rail, params),
          this.#retryConfig,
          (retryErr, attempt) => {
            this.emit({
              type: "disburse.retry",
              rail,
              reference: refKey,
              errorCode: retryErr.code,
              message: `Retry attempt ${attempt}: ${retryErr.message}`
            });
          }
        );
        const latencyMs = Date.now() - startMs;
        if (result.status === "FAILED") {
          this.#health.recordFailure(rail, latencyMs, result.error || `${rail} disbursement failed`);
          const nextState = this.#health.getHealth(rail).state;
          if (nextState !== prevState) {
            this.emit({ type: "circuit.state_change", rail, circuitState: nextState });
          }
          this.emit({ type: "disburse.failed", rail, reference: refKey, latencyMs, message: result.error });
          if (hasFallback) {
            lastFailedResult = result;
            lastError = new Error(result.error || `${rail} disbursement returned FAILED`);
            continue;
          }
          if (this.#idempotencyStore) {
            await this.#idempotencyStore.delete?.(refKey);
          }
        } else {
          this.#health.recordSuccess(rail, latencyMs);
          const nextState = this.#health.getHealth(rail).state;
          if (nextState !== prevState) {
            this.emit({ type: "circuit.state_change", rail, circuitState: nextState });
          }
        }
        const finalResult = {
          ...result,
          attemptedRails,
          failoverFrom: rail !== primaryRail ? primaryRail : void 0
        };
        if (rail !== primaryRail) {
          this.emit({
            type: "disburse.failover",
            rail,
            failoverFrom: primaryRail,
            reference: refKey,
            latencyMs
          });
        }
        this.emit({ type: "disburse.success", rail, reference: refKey, latencyMs });
        if (this.#idempotencyStore && finalResult.status !== "FAILED") {
          await this.#idempotencyStore.set(
            refKey,
            { fingerprint, state: "COMPLETED", rail, updatedAt: Date.now(), result: finalResult },
            this.#idempotencyTtlMs
          );
        }
        return finalResult;
      } catch (err) {
        const latencyMs = Date.now() - startMs;
        lastError = err instanceof Error ? err : new Error(String(err));
        this.#health.recordFailure(rail, latencyMs, lastError.message);
        const nextState = this.#health.getHealth(rail).state;
        if (nextState !== prevState) {
          this.emit({ type: "circuit.state_change", rail, circuitState: nextState });
        }
        this.emit({
          type: "disburse.failed",
          rail,
          reference: refKey,
          latencyMs,
          errorCode: err instanceof PayoutProviderError ? err.code : "PROVIDER_ERROR",
          message: lastError.message
        });
        const isAmbiguous = err instanceof PayoutProviderError && err.isAmbiguous;
        if (isAmbiguous && !params.allowUnsafeTimeoutFailover) {
          if (REFERENCE_LOOKUP_RAILS.has(rail)) {
            try {
              const reconciled = await this.getPayoutStatus({
                transactionId: params.reference,
                reference: params.reference,
                rail
              });
              if (reconciled.status === "FAILED") {
                if (hasFallback) {
                  lastFailedResult = reconciled;
                  continue;
                }
              }
              const recovered = {
                ...reconciled,
                attemptedRails,
                failoverFrom: rail !== primaryRail ? primaryRail : void 0
              };
              if (this.#idempotencyStore && recovered.status !== "FAILED") {
                await this.#idempotencyStore.set(
                  refKey,
                  { fingerprint, state: "COMPLETED", rail, updatedAt: Date.now(), result: recovered },
                  this.#idempotencyTtlMs
                );
              }
              return recovered;
            } catch (statusErr) {
              if (statusErr instanceof PayoutProviderError && statusErr.statusCode === 404) {
                if (hasFallback) continue;
                if (this.#idempotencyStore) await this.#idempotencyStore.delete?.(refKey);
                throw lastError;
              }
            }
          }
          if (this.#idempotencyStore) {
            await this.#idempotencyStore.set(
              refKey,
              { fingerprint, state: "AMBIGUOUS", rail, updatedAt: Date.now() },
              this.#idempotencyTtlMs
            );
          }
          this.emit({
            type: "disburse.ambiguous",
            rail,
            reference: refKey,
            latencyMs,
            errorCode: "AMBIGUOUS_TIMEOUT",
            message: lastError.message
          });
          throw new PayoutAmbiguousError(rail, params.reference, lastError.message);
        }
        if (hasFallback) {
          continue;
        }
        if (this.#idempotencyStore) {
          await this.#idempotencyStore.delete?.(refKey);
        }
        throw lastError;
      }
    }
    if (lastFailedResult) {
      return {
        ...lastFailedResult,
        attemptedRails
      };
    }
    throw lastError || new Error("All configured payout rails failed");
  }
  /**
   * Polls `getPayoutStatus` with configurable exponential backoff until the payout reaches
   * a terminal state (`SUCCESSFUL` or `FAILED`), or throws `RECONCILIATION_TIMEOUT`.
   */
  async waitForSettlement(params, options) {
    const maxAttempts = options?.maxAttempts ?? 10;
    const initialInterval = options?.intervalMs ?? 2e3;
    const multiplier = options?.backoffMultiplier ?? 1.5;
    const maxInterval = options?.maxIntervalMs ?? 15e3;
    let delay = initialInterval;
    let latest;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      latest = await this.getPayoutStatus(params);
      if (latest.status === "SUCCESSFUL" || latest.status === "FAILED") {
        return latest;
      }
      if (attempt < maxAttempts) {
        await sleepMs(delay);
        delay = Math.min(maxInterval, Math.round(delay * multiplier));
      }
    }
    throw new PayoutProviderError({
      message: `Payout "${params.reference || params.transactionId}" on ${params.rail} remained PENDING after ${maxAttempts} reconciliation attempts`,
      rail: params.rail,
      code: "RECONCILIATION_TIMEOUT",
      isAmbiguous: false,
      retryable: true
    });
  }
  /**
   * Returns live uptime/latency health and circuit-breaker state (`CLOSED` / `OPEN` / `HALF_OPEN`).
   */
  getRailHealth(rail) {
    if (rail) {
      return [this.#health.getHealth(rail)];
    }
    return this.getConfiguredRails().map((r) => this.#health.getHealth(r));
  }
  /**
   * Invalidates cached float balances (when `balanceCacheTtlMs > 0`).
   */
  invalidateBalanceCache(rail) {
    if (rail) {
      this.#balanceCache.delete(rail);
    } else {
      this.#balanceCache.clear();
    }
  }
  /**
   * Fetches the latest settlement status for a previously initiated payout.
   */
  async getPayoutStatus(params) {
    if (!params.transactionId) {
      throw new Error("transactionId is required to check payout status");
    }
    return withRetry(async () => {
      if (params.rail === "STRIPE_CONNECT") {
        if (!this.#stripe) throw new Error("Stripe Connect provider is not configured (missing secretKey)");
        return this.#stripe.getPayoutStatus(params.transactionId, params.stripeAccountId, params.reference);
      }
      if (params.rail === "FLUTTERWAVE") {
        if (!this.#flutterwave) throw new Error("Flutterwave provider is not configured (missing secretKey)");
        return this.#flutterwave.getPayoutStatus(params.transactionId, params.reference);
      }
      if (params.rail === "PAYSTACK") {
        if (!this.#paystack) throw new Error("Paystack provider is not configured (missing secretKey)");
        return this.#paystack.getPayoutStatus(params.transactionId, params.reference);
      }
      if (params.rail === "PAWAPAY") {
        if (!this.#pawapay) throw new Error("PawaPay provider is not configured (missing apiToken)");
        return this.#pawapay.getPayoutStatus(params.transactionId, params.reference);
      }
      if (params.rail === "YELLOW_CARD") {
        if (!this.#yellowCard) throw new Error("Yellow Card provider is not configured");
        return this.#yellowCard.getPayoutStatus(params.transactionId, params.reference);
      }
      if (params.rail === "MPESA_DARAJA") {
        if (!this.#mpesaDaraja) throw new Error("M-Pesa Daraja provider is not configured");
        return this.#mpesaDaraja.getPayoutStatus(params.transactionId, params.reference);
      }
      throw new Error(`Unsupported payout rail: ${params.rail}`);
    }, this.#retryConfig);
  }
  async fetchSingleRailBalance(rail) {
    if (this.#balanceCacheTtlMs > 0) {
      const cached = this.#balanceCache.get(rail);
      if (cached && Date.now() < cached.expiresAt) {
        return cached.balances;
      }
    }
    const balances = await withRetry(async () => {
      if (rail === "STRIPE_CONNECT") {
        if (!this.#stripe) throw new Error("Stripe Connect provider is not configured (missing secretKey)");
        return this.#stripe.getBalances();
      }
      if (rail === "FLUTTERWAVE") {
        if (!this.#flutterwave) throw new Error("Flutterwave provider is not configured (missing secretKey)");
        return this.#flutterwave.getBalances();
      }
      if (rail === "PAYSTACK") {
        if (!this.#paystack) throw new Error("Paystack provider is not configured (missing secretKey)");
        return this.#paystack.getBalances();
      }
      if (rail === "PAWAPAY") {
        if (!this.#pawapay) throw new Error("PawaPay provider is not configured (missing apiToken)");
        return this.#pawapay.getBalances();
      }
      if (rail === "YELLOW_CARD") {
        if (!this.#yellowCard) throw new Error("Yellow Card provider is not configured");
        return this.#yellowCard.getBalances();
      }
      if (rail === "MPESA_DARAJA") {
        if (!this.#mpesaDaraja) throw new Error("M-Pesa Daraja provider is not configured");
        return this.#mpesaDaraja.getBalances();
      }
      throw new Error(`Unsupported payout rail: ${rail}`);
    }, this.#retryConfig);
    if (this.#balanceCacheTtlMs > 0) {
      this.#balanceCache.set(rail, {
        balances,
        expiresAt: Date.now() + this.#balanceCacheTtlMs
      });
    }
    return balances;
  }
  /**
   * Queries available float balances for a specific rail or across all configured rails.
   */
  async getBalances(rail) {
    if (rail) {
      return this.fetchSingleRailBalance(rail);
    }
    const configured = this.getConfiguredRails();
    const results = await Promise.all(configured.map((r) => this.fetchSingleRailBalance(r)));
    return results.flat();
  }
  verifyWebhookRaw(rail, rawBody, signature) {
    if (rail === "STRIPE_CONNECT") {
      if (!this.#stripe) throw new Error("Stripe Connect provider is not configured");
      return this.#stripe.verifyWebhook(rawBody, signature);
    }
    if (rail === "FLUTTERWAVE") {
      if (!this.#flutterwave) throw new Error("Flutterwave provider is not configured");
      return this.#flutterwave.verifyWebhook(rawBody, signature);
    }
    if (rail === "PAYSTACK") {
      if (!this.#paystack) throw new Error("Paystack provider is not configured");
      return this.#paystack.verifyWebhook(rawBody, signature);
    }
    if (rail === "PAWAPAY") {
      if (!this.#pawapay) throw new Error("PawaPay provider is not configured");
      return this.#pawapay.verifyWebhook(rawBody, signature);
    }
    if (rail === "YELLOW_CARD") {
      if (!this.#yellowCard) throw new Error("Yellow Card provider is not configured");
      return this.#yellowCard.verifyWebhook(rawBody, signature);
    }
    if (rail === "MPESA_DARAJA") {
      if (!this.#mpesaDaraja) throw new Error("M-Pesa Daraja provider is not configured");
      return this.#mpesaDaraja.verifyWebhook(rawBody, signature);
    }
    throw new Error(`Unsupported payout rail: ${rail}`);
  }
  /**
   * Verifies a provider webhook signature synchronously and normalizes the event.
   * When a synchronous `webhookStore` (like `InMemoryWebhookStore`) is configured, also flags duplicates.
   */
  verifyWebhook(rail, rawBody, signature) {
    const event = this.verifyWebhookRaw(rail, rawBody, signature);
    if (this.#webhookStore) {
      const eventKey = `${rail}:${event.eventType}:${event.transactionId || event.reference}:${event.status}`;
      const seen = this.#webhookStore.hasSeen(eventKey);
      if (typeof seen === "boolean") {
        if (seen) {
          this.emit({ type: "webhook.duplicate", rail, reference: event.reference });
          if (this.#webhookDedup?.rejectDuplicates) {
            throw new PayoutProviderError({
              message: `Duplicate webhook event detected on ${rail} for "${event.reference}"`,
              rail,
              code: "DUPLICATE_WEBHOOK",
              isAmbiguous: false,
              retryable: false
            });
          }
          return { ...event, duplicate: true };
        }
        void this.#webhookStore.markSeen(eventKey, this.#webhookDedup?.ttlMs ?? 864e5);
      }
    }
    this.emit({ type: "webhook.verified", rail, reference: event.reference });
    return event;
  }
  /**
   * Async variant of `verifyWebhook` supporting asynchronous `WebhookStore` backends (e.g. Redis / Postgres).
   */
  async verifyWebhookAsync(rail, rawBody, signature) {
    const event = this.verifyWebhookRaw(rail, rawBody, signature);
    if (this.#webhookStore) {
      const eventKey = `${rail}:${event.eventType}:${event.transactionId || event.reference}:${event.status}`;
      const seen = await this.#webhookStore.hasSeen(eventKey);
      if (seen) {
        this.emit({ type: "webhook.duplicate", rail, reference: event.reference });
        if (this.#webhookDedup?.rejectDuplicates) {
          throw new PayoutProviderError({
            message: `Duplicate webhook event detected on ${rail} for "${event.reference}"`,
            rail,
            code: "DUPLICATE_WEBHOOK",
            isAmbiguous: false,
            retryable: false
          });
        }
        return { ...event, duplicate: true };
      }
      await this.#webhookStore.markSeen(eventKey, this.#webhookDedup?.ttlMs ?? 864e5);
    }
    this.emit({ type: "webhook.verified", rail, reference: event.reference });
    return event;
  }
  /**
   * Verifies a webhook signature, checks duplicate/out-of-order state guards,
   * and confirms the authoritative payout state & amount directly against the provider API.
   */
  async verifyAndConfirmWebhook(rail, rawBody, signature, options) {
    const event = await this.verifyWebhookAsync(rail, rawBody, signature);
    if (event.duplicate) {
      return event;
    }
    const isReversal = /reversed/i.test(event.eventType);
    if (options?.currentStatus && !canTransitionStatus(options.currentStatus, event.status, isReversal)) {
      return {
        ...event,
        status: options.currentStatus
      };
    }
    const confirmed = await this.getPayoutStatus({
      transactionId: event.transactionId || event.reference,
      reference: event.reference || void 0,
      rail,
      stripeAccountId: options?.stripeAccountId
    });
    if (event.amount > 0 && confirmed.amount > 0 && Math.abs(event.amount - confirmed.amount) > 0.01) {
      throw new Error(
        `Webhook amount mismatch on ${rail}: webhook reported ${event.amount}, provider API reported ${confirmed.amount}`
      );
    }
    if (event.currency && confirmed.currency && event.currency !== confirmed.currency) {
      throw new Error(
        `Webhook currency mismatch on ${rail}: webhook reported ${event.currency}, provider API reported ${confirmed.currency}`
      );
    }
    const finalStatus = options?.currentStatus && !canTransitionStatus(options.currentStatus, confirmed.status, isReversal) ? options.currentStatus : confirmed.status;
    return {
      ...event,
      status: finalStatus,
      providerStatus: confirmed.providerStatus || event.providerStatus,
      amount: confirmed.amount || event.amount,
      currency: confirmed.currency || event.currency,
      fee: confirmed.fee ?? event.fee,
      error: confirmed.error || event.error
    };
  }
  matchAccountNames(expectedName, resolvedName, threshold = 0.66) {
    return matchAccountNames(expectedName, resolvedName, threshold);
  }
  canTransitionStatus(currentStatus, nextStatus, allowReversal = false) {
    return canTransitionStatus(currentStatus, nextStatus, allowReversal);
  }
  async resolveBankAccount(bankCode, accountNumber, rail, currency = "NGN") {
    if (rail === "PAYSTACK") {
      if (!this.#paystack) {
        throw new Error("Paystack provider is not configured for bank resolution");
      }
      return this.#paystack.resolveBankAccount(
        resolveProviderCode(bankCode, currency, "PAYSTACK", false),
        accountNumber
      );
    }
    if (rail === "FLUTTERWAVE") {
      if (!this.#flutterwave) {
        throw new Error("Flutterwave provider is not configured for bank resolution");
      }
      return this.#flutterwave.resolveBankAccount(
        resolveProviderCode(bankCode, currency, "FLUTTERWAVE", false),
        accountNumber
      );
    }
    if (this.#flutterwave) {
      try {
        return await this.#flutterwave.resolveBankAccount(
          resolveProviderCode(bankCode, currency, "FLUTTERWAVE", false),
          accountNumber
        );
      } catch (err) {
        if (this.#paystack) {
          return this.#paystack.resolveBankAccount(
            resolveProviderCode(bankCode, currency, "PAYSTACK", false),
            accountNumber
          );
        }
        throw err;
      }
    }
    if (this.#paystack) {
      return this.#paystack.resolveBankAccount(
        resolveProviderCode(bankCode, currency, "PAYSTACK", false),
        accountNumber
      );
    }
    throw new Error("Neither Flutterwave nor Paystack is configured for bank resolution");
  }
  async createConnectOnboardingLink(params) {
    if (!this.#stripe) {
      throw new Error("Stripe Connect provider is not configured for onboarding links");
    }
    return this.#stripe.createOnboardingLink(params);
  }
  /**
   * Independently exports settled/pending payout records directly from a provider (or all configured
   * bulk-exportable providers) for a date range — enabling "two paths, same numbers" auditing.
   */
  async exportSettlements(params) {
    if (!(params.from instanceof Date) || !(params.to instanceof Date) || params.from > params.to) {
      throw new Error("Valid from and to Date bounds (from <= to) are required for settlement export");
    }
    const fetchForRail = async (rail) => withRetry(async () => {
      if (rail === "STRIPE_CONNECT") {
        if (!this.#stripe) throw new Error("Stripe Connect provider is not configured");
        return this.#stripe.exportSettlements(params);
      }
      if (rail === "FLUTTERWAVE") {
        if (!this.#flutterwave) throw new Error("Flutterwave provider is not configured");
        return this.#flutterwave.exportSettlements(params);
      }
      if (rail === "PAYSTACK") {
        if (!this.#paystack) throw new Error("Paystack provider is not configured");
        return this.#paystack.exportSettlements(params);
      }
      if (rail === "YELLOW_CARD") {
        if (!this.#yellowCard) throw new Error("Yellow Card provider is not configured");
        return this.#yellowCard.exportSettlements(params);
      }
      throw new PayoutProviderError({
        message: `Bulk settlement export is not supported directly by ${rail}; reconcile individual references via getPayoutStatus()`,
        rail,
        code: "PROVIDER_ERROR",
        isAmbiguous: false,
        retryable: false
      });
    }, this.#retryConfig);
    if (params.rail) {
      return fetchForRail(params.rail);
    }
    const exportable = [];
    if (this.#stripe) exportable.push("STRIPE_CONNECT");
    if (this.#flutterwave) exportable.push("FLUTTERWAVE");
    if (this.#paystack) exportable.push("PAYSTACK");
    if (this.#yellowCard) exportable.push("YELLOW_CARD");
    const batches = await Promise.all(exportable.map((r) => fetchForRail(r)));
    return batches.flat();
  }
  /**
   * Pure two-path reconciliation diff comparing your local ledger (including AMBIGUOUS payouts)
   * against an independent provider settlement export.
   */
  reconcileBatch(localRecords, providerRecords) {
    return reconcileBatch(localRecords, providerRecords);
  }
  /**
   * Exports normalized SettlementRecords as a formula-injection-safe RFC 4180 CSV for accounting.
   */
  formatSettlementsCsv(records) {
    return formatSettlementsCsv(records);
  }
  /**
   * Safe manual resolution path for a payout stuck in `AMBIGUOUS` state in `IdempotencyStore`.
   * Requires operator attribution (`resolvedBy` + `reason`), refuses to touch non-`AMBIGUOUS` records,
   * and can optionally re-verify status against the provider API before applying the decision.
   */
  async resolveAmbiguous(params) {
    if (!this.#idempotencyStore) {
      throw new PayoutProviderError({
        message: "resolveAmbiguous requires an idempotencyStore to be configured",
        rail: params.rail || "STRIPE_CONNECT",
        code: "VALIDATION_ERROR",
        isAmbiguous: false,
        retryable: false
      });
    }
    const refKey = (params.reference || "").trim();
    const resolvedBy = (params.resolvedBy || "").trim();
    const reason = (params.reason || "").trim();
    const validDecisions = /* @__PURE__ */ new Set(["CONFIRM_SUCCESSFUL", "CONFIRM_FAILED", "RELEASE_FOR_RETRY"]);
    if (!refKey || !resolvedBy || !reason || !validDecisions.has(params.decision)) {
      throw new PayoutProviderError({
        message: "reference, resolvedBy, reason, and a valid decision (CONFIRM_SUCCESSFUL | CONFIRM_FAILED | RELEASE_FOR_RETRY) are required",
        rail: params.rail || "STRIPE_CONNECT",
        code: "VALIDATION_ERROR",
        isAmbiguous: false,
        retryable: false
      });
    }
    const existing = await this.#idempotencyStore.get(refKey);
    const rail = params.rail || existing?.rail;
    if (!existing) {
      throw new PayoutProviderError({
        message: `No idempotency record found for reference "${refKey}"`,
        rail: rail || "STRIPE_CONNECT",
        code: "VALIDATION_ERROR",
        isAmbiguous: false,
        retryable: false
      });
    }
    if (existing.state !== "AMBIGUOUS") {
      throw new PayoutProviderError({
        message: `Cannot resolve reference "${refKey}": current state is ${existing.state || "UNKNOWN"}, expected AMBIGUOUS`,
        rail: rail || "STRIPE_CONNECT",
        code: "IDEMPOTENCY_CONFLICT",
        isAmbiguous: false,
        retryable: false
      });
    }
    let providerStatusChecked = false;
    let providerStatusObserved;
    if (params.verifyWithProvider && rail) {
      try {
        const live = await this.getPayoutStatus({
          transactionId: params.transactionId || refKey,
          reference: refKey,
          rail
        });
        providerStatusChecked = true;
        providerStatusObserved = live.status;
        if ((params.decision === "RELEASE_FOR_RETRY" || params.decision === "CONFIRM_FAILED") && (live.status === "SUCCESSFUL" || live.status === "PENDING")) {
          throw new PayoutProviderError({
            message: `Refusing ${params.decision} for "${refKey}": provider ${rail} reports payout is ${live.status}`,
            rail,
            code: "IDEMPOTENCY_CONFLICT",
            isAmbiguous: false,
            retryable: false
          });
        }
        if (params.decision === "CONFIRM_SUCCESSFUL" && live.status === "FAILED") {
          throw new PayoutProviderError({
            message: `Refusing CONFIRM_SUCCESSFUL for "${refKey}": provider ${rail} reports payout FAILED`,
            rail,
            code: "IDEMPOTENCY_CONFLICT",
            isAmbiguous: false,
            retryable: false
          });
        }
      } catch (err) {
        if (err instanceof PayoutProviderError && err.code === "IDEMPOTENCY_CONFLICT") {
          throw err;
        }
        if (err instanceof PayoutProviderError && err.statusCode === 404) {
          providerStatusChecked = true;
          if (params.decision === "CONFIRM_SUCCESSFUL") {
            throw new PayoutProviderError({
              message: `Refusing CONFIRM_SUCCESSFUL for "${refKey}": provider ${rail} returned 404 (not found)`,
              rail,
              code: "IDEMPOTENCY_CONFLICT",
              isAmbiguous: false,
              retryable: false
            });
          }
        } else {
          throw err;
        }
      }
    }
    const nowMs = Date.now();
    const resolvedAt = new Date(nowMs);
    const audit = {
      decision: params.decision,
      resolvedBy,
      reason,
      resolvedAt: nowMs,
      providerStatusChecked,
      providerStatusObserved
    };
    if (params.decision === "RELEASE_FOR_RETRY") {
      if (!this.#idempotencyStore.delete) {
        throw new PayoutProviderError({
          message: "Configured idempotencyStore does not implement delete(), required for RELEASE_FOR_RETRY",
          rail: rail || "STRIPE_CONNECT",
          code: "VALIDATION_ERROR",
          isAmbiguous: false,
          retryable: false
        });
      }
      await this.#idempotencyStore.delete(refKey);
      if (rail) {
        this.emit({
          type: "ambiguous.resolved",
          rail,
          reference: refKey,
          message: `RELEASE_FOR_RETRY by ${resolvedBy}: ${reason}`
        });
      }
      return {
        reference: refKey,
        rail,
        previousState: "AMBIGUOUS",
        newState: "RELEASED",
        decision: params.decision,
        resolvedBy,
        reason,
        resolvedAt,
        providerStatusChecked,
        providerStatusObserved
      };
    }
    const terminalStatus = params.decision === "CONFIRM_SUCCESSFUL" ? "SUCCESSFUL" : "FAILED";
    const terminalResult = {
      success: terminalStatus === "SUCCESSFUL",
      transactionId: params.transactionId || existing.result?.transactionId || refKey,
      reference: refKey,
      status: terminalStatus,
      rail: rail || existing.result?.rail || "STRIPE_CONNECT",
      amount: params.amount ?? existing.result?.amount ?? 0,
      currency: (params.currency || existing.result?.currency || "").toUpperCase(),
      error: terminalStatus === "FAILED" ? reason : void 0
    };
    await this.#idempotencyStore.set(
      refKey,
      {
        fingerprint: existing.fingerprint,
        state: "COMPLETED",
        rail: terminalResult.rail,
        updatedAt: nowMs,
        result: terminalResult,
        resolution: audit
      },
      this.#idempotencyTtlMs
    );
    this.emit({
      type: "ambiguous.resolved",
      rail: terminalResult.rail,
      reference: refKey,
      message: `${params.decision} by ${resolvedBy}: ${reason}`
    });
    return {
      reference: refKey,
      rail: terminalResult.rail,
      previousState: "AMBIGUOUS",
      newState: "COMPLETED",
      decision: params.decision,
      resolvedBy,
      reason,
      resolvedAt,
      providerStatusChecked,
      providerStatusObserved,
      result: terminalResult
    };
  }
  /**
   * Pure SLA checker returning AMBIGUOUS ledger records older than `maxAgeMs`, sorted oldest-first.
   */
  findStaleAmbiguous(records, maxAgeMs, now) {
    return findStaleAmbiguous(records, maxAgeMs, now);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CURRENCY_COUNTRIES,
  FlutterwaveAdapter,
  InMemoryIdempotencyStore,
  InMemoryWebhookStore,
  MpesaDarajaAdapter,
  OmniPayoutEngine,
  PawaPayAdapter,
  PayoutAmbiguousError,
  PayoutProviderError,
  PaystackAdapter,
  RailHealthTracker,
  StripeConnectAdapter,
  YellowCardAdapter,
  canTransitionStatus,
  classifyProviderError,
  constantTimeHexEqual,
  constantTimeStringEqual,
  currencyExponent,
  encryptMpesaInitiatorPassword,
  fetchWithTimeout,
  findStaleAmbiguous,
  formatSettlementsCsv,
  fromMinorUnits,
  isHttpStatusAmbiguous,
  matchAccountNames,
  normalizeMsisdn,
  reconcileBatch,
  resolveProviderCode,
  sanitizeBaseUrl,
  sleepMs,
  toDeterministicUuid,
  toMinorUnits,
  validateDisburseInputs,
  validateSafeIdentifier,
  withRetry
});
//# sourceMappingURL=index.js.map