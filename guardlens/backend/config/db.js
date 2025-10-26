const mongoose = require('mongoose');

// This connection string assumes your local database is named 'mettle-clone'
// You can change 'mettle-clone' to whatever you named your database.
const db = 'mongodb://localhost:27017/mettle-clone';

const connectDB = async () => {
    try {
        await mongoose.connect(db, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');
    } catch (err) {
        // This will now throw the error up to the startServer function in server.js
        // so the server won't start if the database connection fails.
        throw err; 
    }
};

module.exports = connectDB;

