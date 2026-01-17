const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, },
    appKey: { type: String, required: true, unique: true,
        uppercase: true, trim: true,
    },
    description: { type: String, trim: true, },
    status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE",
    },
},
    { timestamps: true, }
);

// ApplicationSchema.index({ appKey: 1 });

const Application = mongoose.model("APPLICATION", ApplicationSchema);

module.exports = Application;
