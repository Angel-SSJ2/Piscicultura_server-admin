const { Router } = require('express');
const { createUser, getUsers, updateUser } = require('../controllers/user.controller');
const { validateCreateUser, validateUpdateUser } = require('../middlewares/userValidations');
const { validateJWT } = require('../middlewares/validateJWT');
const { validateBossOrAdminRole } = require('../middlewares/validateRoles');

const router = Router();

router.use(validateJWT);
router.use(validateBossOrAdminRole);

router.get('/', getUsers);
router.post('/', validateCreateUser, createUser);
router.put('/:id', validateUpdateUser, updateUser);

module.exports = router;