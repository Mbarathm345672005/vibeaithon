const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// This defines the structure for a single question
const QuestionSchema = new Schema({
    questionText: {
        type: String,
        required: true
    },
    options: [
        { type: String, required: true }
    ],
});

const AssessmentSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    rawText: {
        type: String
    },
    questions: [QuestionSchema],
    // ** THIS FIELD IS NEW **
    isFinalized: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Assessment', AssessmentSchema);