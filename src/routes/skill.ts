import { Router } from 'express';
import { isAuthorized } from '../middlewares/auth';
import {
  createSkill,
  deleteSkill,
  getAllSkills,
  getSkillById,
  updateSkill,
} from '../controllers/skill';

const router = Router();

router
  .route('/')
  .post(isAuthorized, createSkill)
  .get(isAuthorized, getAllSkills);

router
  .route('/:id')
  .get(isAuthorized, getSkillById)
  .patch(isAuthorized, updateSkill)
  .delete(isAuthorized, deleteSkill);

export default router;
