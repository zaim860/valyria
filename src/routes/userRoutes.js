const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { validateUserBody, checkUsernameUnique } = require('../middleware/userMiddleware');

router.post('/users',
     validateUserBody, 
     checkUsernameUnique, 
     userController.createUser
);
router.get('/users', userController.getAllUsers);
router.get('/users/:user_id', userController.getUserById);
router.put('/users/:user_id', 
    validateUserBody, 
    checkUsernameUnique, 
    userController.updateUser
);
// router.delete('/users/:user_id', userController.deleteUser);

module.exports = router;
