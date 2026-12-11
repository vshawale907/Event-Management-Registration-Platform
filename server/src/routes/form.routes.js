const { Router } = require('express');
const formController = require('../controllers/form.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { updateFormSchema } = require('../validators/form.validator');

const router = Router({ mergeParams: true });

router.get('/', asyncHandler(formController.getForm));

router.put(
  '/',
  validate({ body: updateFormSchema }),
  asyncHandler(formController.updateForm)
);

module.exports = router;
