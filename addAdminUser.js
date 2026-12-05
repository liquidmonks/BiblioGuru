import bcrypt from 'bcryptjs';
import User from './models/User.js';
import {runDatabaseCommand} from './config/db.js';

await runDatabaseCommand(
    'Usage: node addAdminUser.js with MONGO_URI, ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD set.',
    async () => {
        const username = 'admin';
        if (await User.exists({username, role: 'admin'})) {
            console.log('Admin already exists.');
            return;
        }
        await User.init();
        await User.updateOne(
            {username, email: process.env.ADMIN_EMAIL, role: 'admin'},
            {$setOnInsert: {password: await bcrypt.hash(process.env.ADMIN_INITIAL_PASSWORD, 10)}},
            {upsert: true, runValidators: true}
        );
        console.log('Admin account ready. Log in with username admin.');
    },
    ['ADMIN_EMAIL', 'ADMIN_INITIAL_PASSWORD']
);
