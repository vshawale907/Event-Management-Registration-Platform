const formService = require('../services/form.service');
const { sendSuccess } = require('../utils/apiResponse');

const getForm = async (req, res) => {
  const form = await formService.getFormByEvent(req.event._id);
  return sendSuccess(res, { form });
};

const updateForm = async (req, res) => {
  const form = await formService.updateFormByEvent(req.event._id, req.body.fields);
  return sendSuccess(res, { form });
};

module.exports = {
  getForm,
  updateForm,
};
