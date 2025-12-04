import { Router } from 'express';
import { body } from 'express-validator';
import { ResourceController } from '../controller/resource.controller';

const router = Router();

// Validation middleware
const createValidation = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isString().withMessage('Name must be a string')
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Name must be between 3 and 100 characters'),
  body('description')
    .optional()
    .isString().withMessage('Description must be a string')
    .trim(),
  body('category')
    .optional()
    .isString().withMessage('Category must be a string')
    .trim(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'pending']).withMessage('Status must be active, inactive, or pending')
];

const updateValidation = [
  body('name')
    .optional()
    .isString().withMessage('Name must be a string')
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Name must be between 3 and 100 characters'),
  body('description')
    .optional()
    .isString().withMessage('Description must be a string')
    .trim(),
  body('category')
    .optional()
    .isString().withMessage('Category must be a string')
    .trim(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'pending']).withMessage('Status must be active, inactive, or pending')
];

// Routes
router.post('/', createValidation, ResourceController.create);
router.get('/', ResourceController.getAll);
router.get('/:id', ResourceController.getById);
router.put('/:id', updateValidation, ResourceController.update);
router.delete('/:id', ResourceController.delete);

export default router;
