const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Assessment = require('../models/Assessment');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const fs = require('fs');

// Set up multer to store files temporarily in an 'uploads' directory
const upload = multer({ dest: 'uploads/' });

// Helper function to parse MCQ text from a PDF
function parseMCQText(rawText) {
    const questions = [];
    // Regex to split the text into blocks that start with a number and a period, e.g., "1. "
    const questionBlocks = rawText.split(/\n(?=\d+\.\s)/).filter(Boolean);

    for (const block of questionBlocks) {
        const lines = block.trim().split('\n');
        if (lines.length < 2) continue; // A valid block needs at least a question and one option

        const questionText = lines[0];
        const options = [];

        // Regex to find lines that look like options, e.g., "A) ...", "B) ..."
        for (let i = 1; i < lines.length; i++) {
            if (/[A-Z]\)\s/.test(lines[i])) {
                options.push(lines[i].trim());
            }
        }

        if (questionText && options.length > 0) {
            questions.push({
                questionText: questionText,
                options: options
            });
        }
    }
    return questions;
}

// @route   POST api/assessments/upload
// @desc    Upload PDF, parse it, and create a new assessment
// @access  Private/Admin
router.post(
    '/upload',
    protect,
    isAdmin,
    upload.single('file'), // Expect a single file in a form field named 'file'
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ msg: 'No file uploaded.' });
            }

            const dataBuffer = fs.readFileSync(req.file.path);
            const data = await pdfParse(dataBuffer);

            const rawText = data.text;
            const parsedQuestions = parseMCQText(rawText);

            if (parsedQuestions.length === 0) {
                fs.unlinkSync(req.file.path); // Clean up the file
                return res.status(400).json({ msg: 'Could not parse any questions. Check the PDF format.' });
            }

            const newAssessment = new Assessment({
                title: req.body.name,
                createdBy: req.user.id,
                rawText: rawText,
                questions: parsedQuestions
            });

            const savedAssessment = await newAssessment.save();

            fs.unlinkSync(req.file.path); // Clean up the file

            res.status(201).json({
                msg: 'Assessment created successfully',
                assessment: savedAssessment
            });

        } catch (err) {
            console.error(err.message);
            if (req.file) {
                fs.unlinkSync(req.file.path); // Clean up file on error
            }
            res.status(500).send('Server Error');
        }
    }
);

// @route   GET api/assessments/active
// @desc    Get all finalized assessments for users to see on their dashboard
// @access  Private (for any logged-in user)
router.get('/active', protect, async (req, res) => {
    try {
        const assessments = await Assessment.find({ isFinalized: true }).select('title createdAt');
        res.json(assessments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/assessments/take/:id
// @desc    Get a single assessment's questions for a user to take the test
// @access  Private (for any logged-in user)
router.get('/take/:id', protect, async (req, res) => {
    try {
        const assessment = await Assessment.findById(req.params.id).select('-rawText -createdBy');
        if (!assessment || !assessment.isFinalized) {
            return res.status(404).json({ msg: 'Assessment not found or is not active.' });
        }
        res.json(assessment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   GET api/assessments/:id
// @desc    Get a single assessment by its ID (for admin verification)
// @access  Private/Admin
router.get('/:id', protect, isAdmin, async (req, res) => {
    try {
        const assessment = await Assessment.findById(req.params.id);
        if (!assessment) {
            return res.status(404).json({ msg: 'Assessment not found' });
        }
        res.json(assessment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/assessments/finalize/:id
// @desc    Finalize an assessment, making it ready for users
// @access  Private/Admin
router.put('/finalize/:id', protect, isAdmin, async (req, res) => {
    try {
        const assessment = await Assessment.findById(req.params.id);
        if (!assessment) {
            return res.status(404).json({ msg: 'Assessment not found' });
        }
        assessment.isFinalized = true;
        await assessment.save();
        res.json({ msg: 'Assessment finalized successfully', assessment });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

