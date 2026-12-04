import { Router } from 'express';
import { body } from 'express-validator';
import authController from '../controllers/auth.controller';
import fieldsValidate from '../middlewares/fieldsValidate';
import jwtValidate from '../middlewares/jwtValidate';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password')
      .isString()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    fieldsValidate
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required'),
    fieldsValidate
  ],
  authController.login
);

router.get('/renew', jwtValidate, authController.renew);

export default router;
