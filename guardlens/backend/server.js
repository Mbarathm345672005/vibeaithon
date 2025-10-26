const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Initialize Express App
const app = express();

// --- Middleware ---

// Enable Cross-Origin Resource Sharing (CORS) for all routes
// This allows your frontend (on a different port) to communicate with your backend
app.use(cors());

// Enable the express.json() middleware to parse incoming JSON payloads
app.use(express.json());


// --- Define API Routes ---

// Any request to '/api/auth' will be handled by the 'auth.js' routes file
app.use('/api/auth', require('./routes/auth'));

// Any request to '/api/admin' will be handled by the 'admin.js' routes file
app.use('/api/admin', require('./routes/admin'));

// Any request to '/api/assessments' will be handled by the 'assessments.js' routes file
app.use('/api/assessments', require('./routes/assessments'));


// --- Start the Server ---

// Asynchronous function to connect to DB and then start the server
const startServer = async () => {
    try {
        // Attempt to connect to the database first
        await connectDB();
        
        // Define the port the server will listen on
        const PORT = process.env.PORT || 5000;
        
        // Start the server
        app.listen(PORT, () => console.log(`Server started successfully on port ${PORT}`));

    } catch (error) {
        // If the database connection fails, log a critical error and exit
        console.error('CRITICAL ERROR: Could not connect to the database. Server is not starting.');
        console.error(error.message);
        process.exit(1); // Exit the process with a failure code
    }
};

// Call the function to start the server
startServer();

