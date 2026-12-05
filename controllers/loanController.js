import Book from '../models/Book.js';
import Loan, {openLoanFilter} from '../models/Loan.js';
import moment from 'moment';

export async function borrowBook(req, res, next) {
    try {
        if (req.user.role === 'admin') return res.status(403).json({error: 'Borrower account required'});
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({error: 'Book not found'});
        if (book.borrowed || await Loan.exists({book: book._id, ...openLoanFilter})) {
            return res.status(409).json({error: 'Book already has an outstanding loan'});
        }
        await Loan.create({
            book: book._id,
            borrower: req.user.id,
            open: true,
            dueDate: moment().add(14, 'days').toDate(),
        });
        res.json({message: 'Loan request pending approval'});
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({error: 'Book already has an outstanding loan'});
        next(err);
    }
}

export async function approveLoan(req, res, next) {
    try {
        const loan = await Loan.findOneAndUpdate(
            {_id: req.params.id, status: 'Pending'}, {status: 'Approved', open: true}
        );
        if (!loan) return res.status(409).json({error: 'No pending loan to approve'});
        res.json({message: 'Loan approved successfully'});
    } catch (err) {
        next(err);
    }
}

export async function returnBook(req, res, next) {
    try {
        const loan = await Loan.findOneAndUpdate(
            {book: req.params.id, borrower: req.user.id, status: 'Approved'},
            {status: 'Returned', returnDate: new Date(), open: true}
        );
        if (!loan) return res.status(409).json({error: 'No approved loan for this borrower and book'});
        res.json({message: 'Return pending verification'});
    } catch (err) {
        next(err);
    }
}

export async function verifyReturn(req, res, next) {
    try {
        const filter = {_id: req.params.id, status: 'Returned', verification: 'Pending'};
        const loan = await Loan.findOne(filter);
        if (!loan) return res.status(409).json({error: 'No return awaiting verification'});
        // Legacy checkouts also stored availability on Book. Release that copy while
        // the outstanding loan still reserves the book, so a retry can finish safely.
        await Book.updateOne({_id: loan.book, borrowed: true, borrower: loan.borrower}, {borrowed: false, borrower: null});
        await Loan.updateOne(filter, {verification: 'Verified', open: false});
        res.json({message: 'Book return verified successfully'});
    } catch (err) {
        next(err);
    }
}

export async function getLoanHistory(req, res, next) {
    try {
        res.json(await Loan.find({borrower: req.user.id}).populate('book'));
    } catch (err) {
        next(err);
    }
}

export async function getAllLoans(req, res, next) {
    try {
        res.json(await Loan.find().populate('book borrower'));
    } catch (err) {
        next(err);
    }
}
