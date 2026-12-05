import {protect, adminOnly} from '../middleware/authMiddleware.js';
import express from 'express';
import {
    deleteBorrower,
    getAllBorrowers,
    loginBorrower,
    registerBorrower,
    updateBorrower
} from '../controllers/borrowerController.js';

const router = express.Router();

router.get('/', protect, adminOnly, getAllBorrowers);
router.post('/register', registerBorrower);
router.post('/login', loginBorrower);
router.put('/:id', protect, adminOnly, updateBorrower); // Update borrower details
router.delete('/:id', protect, adminOnly, deleteBorrower); // Delete a borrower

export default router;
