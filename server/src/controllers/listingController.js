const Listing = require("../models/listingModel")
const Joi = require('joi');

const listingValidationSchema = Joi.object({
    title: Joi.string()
        .trim()
        .required(),

    description: Joi.string()
        .trim()
        .required(),

    category: Joi.string()
        .valid(
            "BOOKS",
            "ELECTRONICS",
            "ACADEMIC_EQUIPMENT",
            "FURNITURE",
            "CYCLES",
            "SPORTS",
            "HOSTEL_ITEMS",
            "CLOTHING",
            "ACCESSORIES",
            "MISCELLANEOUS"
        )
        .required(),

    price: Joi.number()
        .min(0)
        .required(),

    condition: Joi.string()
        .valid("NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR")
        .required(),

    location: Joi.string()
        .trim()
        .required(),

    images: Joi.array()
        .items(Joi.string().uri())
        .default([])
});


exports.createListing= async (req,res)=>{
    const result = listingValidationSchema.validate(req.body);
    if(result.error){
        return res.status(400).json({
            message:result.error.details[0].message
        })
    }
    try {
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });
    
    const listing = new Listing({
        title: result.value.title,
        description: result.value.description,
        category: result.value.category,
        price: result.value.price,
        condition: result.value.condition,
        location: result.value.location,
        images: result.value.images,
        seller:userId
    })

    await listing.save();
    return res.status(201).json({ listing });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.allListings = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        const total = await Listing.countDocuments({
            status: "ACTIVE"
        });

        const listings = await Listing.find({
            status: "ACTIVE"
        })
        .populate('seller', 'name department year hostel avatar')
        .skip(skip)
        .limit(limit);

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            listings,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: 'Server error'
        });
    }
};

exports.showListing= async (req,res) =>{
    try{
        const listing = await Listing.findById(req.params.id).populate('seller', 'name email department year hostel avatar')
        if(!listing)return res.status(404).json({ message: '404 not found' });
        return res.status(200).json({listing});
    }catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}



exports.updateListing = async(req,res)=>{
    const result = listingValidationSchema.validate(req.body);
    if(result.error){
        return res.status(400).json({
            message:result.error.details[0].message
        })
    }
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });
    
    const listing = await Listing.findById(req.params.id);
    if(!listing)return res.status(404).json({ message: '404 not found' });

    if(listing.seller.toString() === userId){
        listing.title = result.value.title;
        listing.description = result.value.description;
        listing.category = result.value.category;
        listing.price = result.value.price;
        listing.condition = result.value.condition;
        listing.location = result.value.location;
        listing.images = result.value.images;
        await listing.save();
        return res.status(200).json({listing});
    }
    return res.status(403).json({ message: 'Forbidden' });
}

exports.deleteListing = async(req,res)=>{
    const userId = req.user && req.user.userId;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const listing = await Listing.findById(req.params.id);
    if(!listing)return res.status(404).send();

    if(listing.seller.toString() === userId){
        await Listing.findByIdAndDelete(listing._id);
        return res.status(204).send();
    }
    return res.status(403).json({ message: 'Forbidden' });
}