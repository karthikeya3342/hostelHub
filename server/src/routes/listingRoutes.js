const express = require('express');
const authMiddleware = require('../middleware/authMiddleware')
const listingController = require('../controllers/listingController')
const router = express.Router();
const uploadMiddleware = require("../middleware/uploadMiddleware");
const upload = uploadMiddleware("hostelhub/listings");

router.post('/',authMiddleware,upload.array("images", 5),listingController.createListing);
router.get('/',listingController.allListings);
router.get('/my',authMiddleware,listingController.myListings);
router.get('/:id',listingController.showListing);
router.put('/:id',authMiddleware,upload.array("images", 5),listingController.updateListing);
router.delete('/:id',authMiddleware,listingController.deleteListing);



module.exports=router;