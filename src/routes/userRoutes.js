const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { validateUserBody, checkUsernameUnique } = require('../middleware/userMiddleware');

router.post('/users',
     validateUserBody, 
     checkUsernameUnique, 
     controller.createUser
);
router.get('/users', controller.getAllUsers);
router.get('/users/:user_id', controller.getUserById);
router.put('/users/:user_id', 
    validateUserBody, 
    checkUsernameUnique, 
    controller.updateUser
);
// router.delete('/users/:user_id', userController.deleteUser);

module.exports = router;
