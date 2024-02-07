import { getRoles, createRole, deleteRole } from '../controllers/role';
import { Router } from 'express';

const router = Router();

router.route('/').get(getRoles).post(createRole);
router.route('/:id').delete(deleteRole);

export default router;
