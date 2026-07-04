const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { spawn } = require('child_process');
const Book = require('./models/Book');

const app = express();

// Middleware
app.use(express.json()); 
app.use(cors());         

// Connect to MongoDB (Fixed version without deprecated options)
mongoose.connect('mongodb://localhost:27017/book-project')
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => console.log('Database connection error:', err));

// ==========================================
// REST APIs (CRUD OPERATIONS)
// ==========================================

// 1. CREATE (POST): Add a new book to the Read List
app.post('/api/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();
        res.status(201).json(savedBook);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add book' });
    }
});

// 2. READ (GET): Fetch all books in the Read List
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find();
        res.status(200).json(books);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch books' });
    }
});

// 3. UPDATE (PUT): Update a book's status
app.put('/api/books/:id', async (req, res) => {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } 
        );
        res.status(200).json(updatedBook);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update book' });
    }
});

// 4. DELETE (DELETE): Remove a book from the Read List
app.delete('/api/books/:id', async (req, res) => {
    try {
        await Book.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Book deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete book' });
    }
});

// ==========================================
// AI RECOMMENDATION API
// ==========================================

// 5. RECOMMEND (GET): Call Python script for ML recommendations
app.get('/api/recommend', (req, res) => {
    const genre = req.query.genre;
    if (!genre) return res.status(400).json({ error: 'Please provide a genre' });

    const pythonProcess = spawn('python', ['recommendation_model.py', genre]);
    let dataString = '';

    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error(`Python Error: ${data}`);
    });

    pythonProcess.on('close', (code) => {
        if (code !== 0) return res.status(500).json({ error: 'Failed to get recommendations' });
        try {
            const recommendations = JSON.parse(dataString);
            res.status(200).json(recommendations);
        } catch (err) {
            res.status(500).json({ error: 'Error parsing data' });
        }
    });
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});