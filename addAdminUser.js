import {MongoClient} from 'mongodb';
import bcrypt from 'bcrypt';

// Correct MongoDB connection string
const uri = 'mongodb+srv://biblioadmin:<password>@bibliogurucluster.algnq.mongodb.net/?retryWrites=true&w=majority&appName=BiblioGuruCluster'; // Replace <password> with your actual password
const dbName = 'biblioguru'; // Replace with your database name

async function addAdminUser() {
    const client = new MongoClient(uri, {useNewUrlParser: true, useUnifiedTopology: true});

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db(dbName);
        const collection = db.collection('users');

        const username = 'admin';
        const plainPassword = 'password123';
        const saltRounds = 10;

        // Hash the password
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

        // Check if the admin user already exists
        const existingAdmin = await collection.findOne({username});
        if (existingAdmin) {
            console.log('Admin user already exists:', existingAdmin);
            return;
        }

        // Create the admin user object
        const user = {
            username: username,
            password: hashedPassword,
            role: 'admin',
        };

        // Insert the admin user into the database
        const result = await collection.insertOne(user);
        console.log('Admin user inserted with _id:', result.insertedId);
    } catch (err) {
        console.error('Error inserting admin user:', err);
    } finally {
        await client.close();
    }
}

// Run the function
addAdminUser().catch(console.error);
