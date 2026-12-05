import Loan, {openLoanFilter} from '../models/Loan.js';
import Book from '../models/Book.js';

// Get all books
export const getAllBooks = async (req, res) => {
    try {
        const [books, loans] = await Promise.all([
            Book.find().lean(),
            Loan.find(openLoanFilter, 'book borrower status').lean(),
        ]);
        const byBook = new Map(loans.map(loan => [String(loan.book), loan]));
        res.json(books.map(book => {
            const loan = byBook.get(String(book._id));
            if (!loan) return book;
            return {...book, borrowed: loan.status !== 'Pending', pending: loan.status === 'Pending', borrower: loan.borrower};
        }));
    } catch (err) {
        res.status(500).json({error: 'Server Error'});
    }
};

// Create a new book
export const createBook = async (req, res) => {
    try {
        const {title, author, imageUrl, description} = req.body;
        const newBook = new Book({title, author, imageUrl, description});
        const savedBook = await newBook.save();

        res.status(201).json(savedBook);
    } catch (err) {
        res.status(500).json({error: 'Server Error'});
    }
};

// Update book details
export const updateBook = async (req, res) => {
    try {
        const bookId = req.params.id;
        const {title, author, imageUrl} = req.body;
        const updates = {title, author, imageUrl};

        const updatedBook = await Book.findByIdAndUpdate(bookId, updates, {new: true, runValidators: true});
        if (!updatedBook) {
            return res.status(404).json({error: 'Book not found'});
        }

        res.status(200).json(updatedBook);
    } catch (err) {
        res.status(500).json({error: 'Server Error'});
    }
};

// Delete a book
export const deleteBook = async (req, res) => {
    try {
        const bookId = req.params.id;
        const deletedBook = await Book.findByIdAndDelete(bookId);

        if (!deletedBook) {
            return res.status(404).json({error: 'Book not found'});
        }

        res.status(200).json({message: 'Book deleted successfully'});
    } catch (err) {
        res.status(500).json({error: 'Server Error'});
    }
};
