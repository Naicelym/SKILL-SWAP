import mongoose from "mongoose";

const skillSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    offering : {
        type: String,
        required: true,
        trim: true
    },
    offeringDescription : {
        type: String,
        trim: true
    },
    seeking : {
        type: String,
        required: true,
        trim: true
    },
    seekingDescription : {
        type: String,
        trim: true
    },
    category: {
        type: String,
        enum: ['Design', 'Development', 'Marketing', 'Writing', 'Music', 'Cooking', 'Other'],
        default: 'Other'
    },
    status: {
        type: String,
        enum: ['active', 'matched', 'completed'],
    },
}, { timestamps: true });

const Skill = mongoose.model("Skill", skillSchema); 
export default Skill;
