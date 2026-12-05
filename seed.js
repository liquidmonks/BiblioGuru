import Book from './models/Book.js';
import {runDatabaseCommand} from './config/db.js';

const books = [
    {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        imageUrl: 'https://m.media-amazon.com/images/I/81QuEGw8VPL.jpg',
    },
    {
        title: '1984',
        author: 'George Orwell',
        imageUrl: 'https://m.media-amazon.com/images/I/71rpa1-kyvL._AC_UF1000,1000_QL80_.jpg',
    },
    {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        imageUrl: 'https://m.media-amazon.com/images/I/81aY1lxk+9L._AC_UF1000,1000_QL80_.jpg',
    },
    {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        imageUrl: 'https://m.media-amazon.com/images/I/8125BDk3l9L.jpg',
    },
    {
        title: 'Moby Dick',
        author: 'Herman Melville',
        imageUrl: 'https://m.media-amazon.com/images/I/71d5wo+-MuL.jpg',
    },
];

await runDatabaseCommand('Usage: node seed.js with MONGO_URI set.', async () => {
    for (const book of books) {
        await Book.updateOne({title: book.title, author: book.author}, {$setOnInsert: book}, {upsert: true});
    }
    console.log('Sample catalog ready.');
});
