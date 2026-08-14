const express = require('express')
const router = express.Router();
const userController = require('../controllers/userController')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/me',authMiddleware,userController.getMe);
router.get('/:id',userController.getId);
router.put('/me',authMiddleware,userController.updateMe);

module.exports=router;