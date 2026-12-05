import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import {pathToFileURL} from 'node:url';
import connectDB from './config/db.js';
import bookRoutes from './routes/bookRoutes.js';
import borrowerRoutes from './routes/borrowerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import Loan from './models/Loan.js';
import loanRoutes from './routes/loanRoutes.js';

export const app = express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => res.json({status: 'ok'}));
app.use('/api/books', bookRoutes);
app.use('/api/borrowers', borrowerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use((req, res) => res.status(404).json({error: 'Route not found'}));
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({error: err.type === 'entity.parse.failed' ? 'Invalid JSON' : 'Request failed'});
});

export default app;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace-with-32-char-random-secret') {
        console.error('Set a private JWT_SECRET before starting the server.');
        process.exitCode = 1;
    } else {
        try {
            await connectDB();
            await Loan.init();
            const port = process.env.PORT || 5000;
            app.listen(port, () => console.log(`Server running on port ${port}`));
        } catch {
            await mongoose.disconnect();
            console.error('Could not initialize MongoDB. Check MONGO_URI, database availability and index permissions.');
            process.exitCode = 1;
        }
    }
}
