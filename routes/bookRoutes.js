import {protect, adminOnly} from '../middleware/authMiddleware.js';
import express from 'express';
import {createBook, deleteBook, getAllBooks, updateBook} from '../controllers/bookController.js';

const router = express.Router();

router.get('/', getAllBooks);
router.post('/', protect, adminOnly, createBook);
router.put('/:id', protect, adminOnly, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

export default router;
