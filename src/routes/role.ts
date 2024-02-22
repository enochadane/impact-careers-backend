import { Router } from 'express';
import { getRoles, createRole, deleteRole } from '../controllers/role';

const router = Router();

router.route('/').get(getRoles).post(createRole);
router.route('/:id').delete(deleteRole);

export default router;
