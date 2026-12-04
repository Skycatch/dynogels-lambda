'use strict';

const Joi = require('joi');

// Joi 17 clears the advisories in Joi 11, but this library and its callers still
// use a few Joi 11 patterns. Patch those in place so the upgrade is not a breaking
// change: legacy `.default(value, description)`, `array.includes()`, `describe()`
// `children`/`meta`, synchronous `Joi.validate()`, and `error: null`.

const typeNames = [
  'any',
  'alternatives',
  'array',
  'boolean',
  'binary',
  'date',
  'function',
  'link',
  'number',
  'object',
  'string',
  'symbol'
];

const legacyDescribe = (desc) => {
  if (!desc || typeof desc !== 'object') {
    return desc;
  }

  if (desc.keys && !desc.children) {
    desc.children = desc.keys;
  }

  if (desc.metas && !desc.meta) {
    desc.meta = desc.metas;
  }

  if (desc.children && typeof desc.children === 'object') {
    Object.keys(desc.children).forEach((key) => {
      legacyDescribe(desc.children[key]);
    });
  }

  if (Array.isArray(desc.items)) {
    desc.items.forEach(legacyDescribe);
  } else if (desc.items) {
    legacyDescribe(desc.items);
  }

  return desc;
};

const patchType = (typeName) => {
  if (typeof Joi[typeName] !== 'function') {
    return;
  }

  const proto = Object.getPrototypeOf(Joi[typeName]());

  if (typeof proto.default === 'function' && !proto.default.__dynogelsCompat) {
    const originalDefault = proto.default;
    const defaultCompat = function defaultCompat(value, options) {
      if (typeof options === 'string') {
        return originalDefault.call(this, value);
      }

      return originalDefault.call(this, value, options);
    };
    defaultCompat.__dynogelsCompat = true;
    proto.default = defaultCompat;
  }

  if (typeof proto.describe === 'function' && !proto.describe.__dynogelsCompat) {
    const originalDescribe = proto.describe;
    const describeCompat = function describeCompat() {
      return legacyDescribe(originalDescribe.apply(this, arguments));
    };
    describeCompat.__dynogelsCompat = true;
    proto.describe = describeCompat;
  }

  if (typeof proto.items === 'function' && typeof proto.includes !== 'function') {
    proto.includes = function includesCompat() {
      return this.items.apply(this, arguments);
    };
  }
};

if (!Joi.__dynogelsCompat) {
  typeNames.forEach(patchType);

  Joi.validate = (value, schema, options, callback) => {
    let opts = options;
    let cb = callback;

    if (typeof opts === 'function') {
      cb = opts;
      opts = undefined;
    }

    const result = schema.validate(value, opts);
    const error = result.error || null;

    if (typeof cb === 'function') {
      cb(error, result.value);
    }

    return {
      error,
      value: result.value
    };
  };

  Joi.__dynogelsCompat = true;
}

module.exports = Joi;
