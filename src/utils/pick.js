/**
 * Pick specific keys from an object.
 * Useful for filtering req.query or req.body to only allowed fields.
 *
 * @param {object} object - Source object
 * @param {string[]} keys - Keys to pick
 * @returns {object} Filtered object
 */
const pick = (object, keys) => {
  return keys.reduce((result, key) => {
    if (object && Object.prototype.hasOwnProperty.call(object, key)) {
      result[key] = object[key];
    }
    return result;
  }, {});
};

module.exports = pick;
