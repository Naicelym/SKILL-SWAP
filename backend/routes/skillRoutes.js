import express from 'express';
import {
    createSkill,
    getAllSkills,
    getMySkills,
    getSkillById,
    updateSkill,
    deleteSkill,
    findMatches
} from '../controllers/skillController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getAllSkills)
    .post(protect, createSkill);

router.get('/my-skills', protect, getMySkills);
router.get('/matches/:id', protect, findMatches);

router.route('/:id')
    .get(getSkillById)
    .put(protect, updateSkill)
    .delete(protect, deleteSkill);

export default router;