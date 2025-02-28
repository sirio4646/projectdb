const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const userController = require('../controllers/user');

const apiLimit = rateLimit({
    windowMs: 1000 * 60 * 3,
    max: 100,
    message: "You have exceeded the 100 requests in 3 minutes limit!"
});

router.post('/users', apiLimit, userController.createUser);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);
router.get('/users/:id', userController.getUser);
router.get('/users', userController.getUsers);

module.exports = router;