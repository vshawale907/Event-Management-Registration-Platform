const { Router } = require('express');
const formController = require('../controllers/form.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = Router({ mergeParams: true });

router.get('/', asyncHandler(formController.getForm));
router.put('/', asyncHandler(formController.updateForm));

module.exports = router;
