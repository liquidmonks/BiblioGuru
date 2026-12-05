import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema(
    {
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Book',
            required: true,
        },
        borrower: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Borrower',
            required: true,
        },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Returned'],
            default: 'Pending', // Initial state when loan is created
        },
        verification: {
            type: String,
            enum: ['Pending', 'Verified'],
            default: 'Pending', // Verification state for returned books
        },
        borrowedDate: {
            type: Date,
            default: Date.now,
        },
        dueDate: Date,
        open: Boolean,
        returnDate: {
            type: Date,
            required: false,
        },
    },
    {timestamps: true}
);

// A book can have one outstanding request, including a return awaiting verification.
loanSchema.index({book: 1}, {unique: true, partialFilterExpression: {open: true}});

// Include outstanding records created before the open field existed.
export const openLoanFilter = {$or: [
    {open: true},
    {status: {$in: ['Pending', 'Approved']}},
    {status: 'Returned', verification: 'Pending'},
]};

export default mongoose.model('Loan', loanSchema);
