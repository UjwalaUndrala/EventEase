const crypto = require('crypto');

/**
 * Generate a high-entropy unique ticket code for event registrations
 * @param {string} category 
 * @returns {string} e.g. EE-HACK-9F3C1A
 */
const generateTicketCode = (category = 'EVNT') => {
  const prefix = 'EE';
  const catCode = (category || 'EVNT').substring(0, 4).toUpperCase();
  const randomSegment = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${catCode}-${randomSegment}`;
};

module.exports = generateTicketCode;
