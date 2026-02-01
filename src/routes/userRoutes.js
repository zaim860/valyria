const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { validateUserBody, checkUsernameUnique, checkEmailUnique } = require('../middleware/userMiddleware');

router.post('/login', controller.login);
router.post('/users',
    validateUserBody,
    checkUsernameUnique,
    checkEmailUnique,
    controller.createUser
);
router.get('/users', controller.getAllUsers);
router.get('/users/:user_id', controller.getUserById);
router.put('/users/:user_id',
    validateUserBody,
    checkUsernameUnique,
    checkEmailUnique,
    controller.updateUser
);
// router.delete('/users/:user_id', userController.deleteUser);

module.exports = router;
