"use stric";

const statusCodes = require("./statusCodes");
const reasonPhrases = require("./reasonPhrases");

class SuccessResponse {
  constructor({
    success,
    message,
    statusCode = statusCodes.OK,
    metadata = {},
  }) {
    this.success = true;
    this.message = !message ? reasonPhrasesCode : message;
    this.statusCode = statusCode;
    this.metadata = metadata;
  }

  send(res, header = {}) {
    return res.status(this.statusCode).json(this);
  }
}

class OK extends SuccessResponse {
  constructor({ success, message, statusCode = statusCodes.OK, metadata }) {
    super({ success, message, statusCode, metadata });
  }
}

class Created extends SuccessResponse {
  constructor({
    success,
    message,
    statusCode = statusCodes.CREATED,
    metadata,
  }) {
    super({ success, message, statusCode, metadata });
  }
}

module.exports = {
  OK,
  Created,
};
