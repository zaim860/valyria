const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { validateUserBody, checkUsernameUnique, checkEmailUnique } = require('../middleware/userMiddleware');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/login', controller.login);
router.post('/users',
    validateUserBody,
    checkUsernameUnique,
    checkEmailUnique,
    controller.createUser
);
router.get('/users', verifyToken, controller.getAllUsers);
router.get('/users/:user_id', verifyToken, controller.getUserById);
router.put('/users/:user_id',
    verifyToken,
    validateUserBody,
    checkUsernameUnique,
    checkEmailUnique,
    controller.updateUser
);
// router.delete('/users/:user_id', userController.deleteUser);

module.exports = router;
