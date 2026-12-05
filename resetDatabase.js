import Book from './models/Book.js';
import Loan from './models/Loan.js';
import {runDatabaseCommand} from './config/db.js';

const usage = 'Usage: node resetDatabase.js --confirm with MONGO_URI set. Clears loans and releases all books.';
if (process.argv.includes('--help')) {
    console.log(usage);
} else if (!process.argv.includes('--confirm')) {
    console.error(usage);
    process.exitCode = 1;
} else {
    await runDatabaseCommand(usage, async () => {
        await Loan.deleteMany({});
        await Book.updateMany({}, {borrowed: false, borrower: null});
        console.log('Loans cleared and books released.');
    });
}
