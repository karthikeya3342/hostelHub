const express = require('express');
const authMiddleware = require('../middleware/authMiddleware')
const listingController = require('../controllers/listingController')
const router = express.Router();

router.post('/',authMiddleware,listingController.createListing);
router.get('/',listingController.allListings);
router.get('/:id',listingController.showListing);
router.put('/:id',authMiddleware,listingController.updateListing);
router.delete('/:id',authMiddleware,listingController.deleteListing);



module.exports=router;