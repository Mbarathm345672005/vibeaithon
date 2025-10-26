const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { protect, isItManager } = require('../middleware/authMiddleware');

// @route   GET api/admin/pending
// @desc    Get all pending admin accounts
// @access  Private/IT_Manager
router.get('/pending', protect, isItManager, async (req, res) => {
    try {
        // Find users with the role 'admin' that are not yet approved
        const pendingAdmins = await User.find({ role: 'admin', isApproved: false }).select('-password');
        res.json(pendingAdmins);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/admin/approve/:id
// @desc    Approve an admin account
// @access  Private/IT_Manager
router.put('/approve/:id', protect, isItManager, async (req, res) => {
    try {
        const admin = await User.findById(req.params.id);
        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({ msg: 'Admin account not found' });
        }
        admin.isApproved = true;
        await admin.save();
        res.json({ msg: 'Admin approved successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/admin/deny/:id
// @desc    Deny (delete) an admin account
// @access  Private/IT_Manager
router.delete('/deny/:id', protect, isItManager, async (req, res) => {
    try {
        const admin = await User.findById(req.params.id);
        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({ msg: 'Admin account not found' });
        }
        await User.deleteOne({ _id: req.params.id });
        res.json({ msg: 'Admin denied and removed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;

