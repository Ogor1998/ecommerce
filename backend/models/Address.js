const mongoose = require('mongoose')
const { Schema } = mongoose;

const addressSchema = new Schema({
    title: String,
    lineOne: String,
    lineTwo: String,
    city: String,
    state: String,
    main: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })


module.exports = addressSchema