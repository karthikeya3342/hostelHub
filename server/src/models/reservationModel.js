const mongoose = require('mongoose')
const Schema = mongoose.Schema;

const reservationSchema = new Schema({
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    listing: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing",
        required: true
    },
    status: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REJECTED","CANCELLED","COMPLETED"],
        default: "PENDING"
    }
},{
    timestamps: true
})

reservationSchema.index(
    { buyer: 1, listing: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "PENDING"
        }
    }
);

const Reservation = mongoose.model('Reservation',reservationSchema);


module.exports= Reservation;