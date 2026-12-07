import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {

        type: String,
        required: true,
        unique: true
    },
    credit: {
        type: Number,
        default: 100
    },
    lastCreditRefillAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;