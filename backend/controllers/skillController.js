import Skill from '../models/skill.js';
import User from '../models/user.js';

// @desc    Create a new skill post
// @route   POST /api/skills
// @access  Private
export const createSkill = async (req, res) => {
    try {
        const { offering, offeringDescription, seeking, seekingDescription, category } = req.body;

        // Validation
        if (!offering || !seeking) {
            return res.status(400).json({ message: 'Please provide what you offer and what you seek' });
        }

        const skill = await Skill.create({
            user: req.user._id,
            offering,
            offeringDescription,
            seeking,
            seekingDescription,
            category
        });

        // Add skill to user's skillPosts array
        await User.findByIdAndUpdate(req.user._id, {
            $push: { skillPosts: skill._id }
        });

        res.status(201).json(skill);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all active skills
// @route   GET /api/skills
// @access  Public
export const getAllSkills = async (req, res) => {
    try {
        const skills = await Skill.find({ status: 'active' })
            .populate('user', 'name email location')
            .sort({ createdAt: -1 });

        res.json(skills);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user's own skills
// @route   GET /api/skills/my-skills
// @access  Private
export const getMySkills = async (req, res) => {
    try {
        const skills = await Skill.find({ user: req.user._id })
            .sort({ createdAt: -1 });

        res.json(skills);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get skill by ID
// @route   GET /api/skills/:id
// @access  Public
export const getSkillById = async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id)
            .populate('user', 'name email location bio');

        if (skill) {
            res.json(skill);
        } else {
            res.status(404).json({ message: 'Skill not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update skill
// @route   PUT /api/skills/:id
// @access  Private
export const updateSkill = async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        // Check if user owns this skill
        if (skill.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this skill' });
        }

        skill.offering = req.body.offering || skill.offering;
        skill.offeringDescription = req.body.offeringDescription || skill.offeringDescription;
        skill.seeking = req.body.seeking || skill.seeking;
        skill.seekingDescription = req.body.seekingDescription || skill.seekingDescription;
        skill.category = req.body.category || skill.category;
        skill.status = req.body.status || skill.status;

        const updatedSkill = await skill.save();
        res.json(updatedSkill);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete skill
// @route   DELETE /api/skills/:id
// @access  Private
export const deleteSkill = async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        // Check if user owns this skill
        if (skill.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this skill' });
        }

        await skill.deleteOne();

        // Remove skill from user's skillPosts array
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { skillPosts: skill._id }
        });

        res.json({ message: 'Skill removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Find matching skills
// @route   GET /api/skills/matches/:id
// @access  Private
export const findMatches = async (req, res) => {
    try {
        const userSkill = await Skill.findById(req.params.id);

        if (!userSkill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        console.log('Finding matches for:', {
            offering: userSkill.offering,
            seeking: userSkill.seeking
        });

        // Find skills where:
        // 1. Other users are seeking what I offer
        // 2. Other users are offering what I seek
        // 3. Exclude my own skills
        const matches = await Skill.find({
            user: { $ne: req.user._id },
            status: 'active',
            $and: [
                {
                    $or: [
                        { seeking: { $regex: userSkill.offering, $options: 'i' } },
                        { offering: { $regex: userSkill.seeking, $options: 'i' } }
                    ]
                }
            ]
        }).populate('user', 'name email location bio');

        console.log('Matches found:', matches.length);

        res.json(matches);
    } catch (error) {
        console.error('Match error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};