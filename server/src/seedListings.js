const mongoose = require("mongoose");
const Listing = require("./models/listingModel");

mongoose.connect("mongodb://localhost:27017/hostelhub")
    .then(async () => {
        console.log("MongoDB connected");

        const sellerId = "6a7cb79c63f56e74780434db";

        const categories = [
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
        ];

        const conditions = [
            "NEW",
            "LIKE_NEW",
            "GOOD",
            "FAIR",
            "POOR"
        ];

        const locations = [
            "Hostel A",
            "Hostel B",
            "Hostel C",
            "Library",
            "Academic Block",
            "Canteen"
        ];

        const listings = [];

        for (let i = 1; i <= 50; i++) {
            listings.push({
                seller: sellerId,

                title: `Test Listing ${i}`,

                description: `This is test listing number ${i} for testing HostelHub.`,

                category: categories[i % categories.length],

                price: 100 + (i * 50),

                condition: conditions[i % conditions.length],

                images: [],

                location: locations[i % locations.length],

                type: "SALE",

                status: "ACTIVE"
            });
        }

        await Listing.insertMany(listings);

        console.log("50 listings created successfully");

        await mongoose.connection.close();
    })
    .catch((err) => {
        console.error("Error:", err);
    });