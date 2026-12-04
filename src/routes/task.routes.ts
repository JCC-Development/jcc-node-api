import { Router } from 'express';
import { body, param, query } from 'express-validator';
import taskController from '../controllers/task.controller';
import fieldsValidate from '../middlewares/fieldsValidate';
import jwtValidate from '../middlewares/jwtValidate';

const router = Router();
const validStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];

const taskIdValidation = param('id')
  .isInt({ min: 1 })
  .withMessage('Task ID must be a positive integer');

const dateValidation = (field: ReturnType<typeof body>) =>
  field
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('dueDate must be a valid ISO 8601 date');

router.use(jwtValidate);

router.get(
  '/',
  [
    query('status').optional().isIn(validStatuses).withMessage('Status is invalid'),
    query('priority').optional().isIn(validPriorities).withMessage('Priority is invalid'),
    fieldsValidate
  ],
  taskController.list
);

router.get('/:id', [taskIdValidation, fieldsValidate], taskController.get);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
    body('description').optional({ nullable: true }).isString().withMessage('Description must be a string'),
    body('status').optional().isIn(validStatuses).withMessage('Status is invalid'),
    body('priority').optional().isIn(validPriorities).withMessage('Priority is invalid'),
    dateValidation(body('dueDate')),
    fieldsValidate
  ],
  taskController.create
);

router.put(
  '/:id',
  [
    taskIdValidation,
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty')
      .isLength({ max: 150 }),
    body('description').optional({ nullable: true }).isString().withMessage('Description must be a string'),
    body('status').optional().isIn(validStatuses).withMessage('Status is invalid'),
    body('priority').optional().isIn(validPriorities).withMessage('Priority is invalid'),
    dateValidation(body('dueDate')),
    fieldsValidate
  ],
  taskController.update
);

router.patch(
  '/:id/status',
  [
    taskIdValidation,
    body('status').isIn(validStatuses).withMessage('Status is invalid'),
    fieldsValidate
  ],
  taskController.updateStatus
);

router.delete('/:id', [taskIdValidation, fieldsValidate], taskController.remove);

export default router;
