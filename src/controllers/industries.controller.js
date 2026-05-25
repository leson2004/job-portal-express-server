const { OK } = require("../core/successResponse");
const industriesService = require("../services/industries.service");

class industriesController {
  async getAllCategory(req, res) {
    const data = await industriesService.getAllCategory();
    return new OK({
      message: "get all industries successfully",
      metadata: data,
    }).send(res);
  }
}
module.exports = new industriesController();
