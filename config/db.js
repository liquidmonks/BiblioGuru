import 'dotenv/config';
import mongoose from 'mongoose';

export default async function connectDB() {
    if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in the environment or root .env.');
    await mongoose.connect(process.env.MONGO_URI);
}

// Limit CLI output to configuration guidance. Driver errors can include connection details.
export async function runDatabaseCommand(usage, work, required = []) {
    if (process.argv.includes('--help')) {
        console.log(usage);
        return;
    }
    const missing = ['MONGO_URI', ...required].filter(key => !process.env[key]);
    if (missing.length) {
        console.error(`Missing ${missing.join(', ')}. ${usage}`);
        process.exitCode = 1;
        return;
    }
    try {
        await connectDB();
        await work();
    } catch {
        console.error(`Database command failed. Check database access and configuration. ${usage}`);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}
