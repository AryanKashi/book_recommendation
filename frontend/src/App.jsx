import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Run: npm install axios

const App = () => {
    const [books, setBooks] = useState([]);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');

    const API_URL = 'http://localhost:5000/api/books';

    // READ: Fetch books when component loads
    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const response = await axios.get(API_URL);
            setBooks(response.data);
        } catch (error) {
            console.error("Error fetching books", error);
        }
    };

    // CREATE: Add to Read List
    const addBook = async (e) => {
        e.preventDefault();
        try {
            const newBook = { title, author, status: 'Want to Read' };
            await axios.post(API_URL, newBook);
            setTitle('');
            setAuthor('');
            fetchBooks(); // Refresh the list
        } catch (error) {
            console.error("Error adding book", error);
        }
    };

    // UPDATE: Change reading status
    const updateStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Want to Read' ? 'Reading' : 'Completed';
        try {
            await axios.put(`${API_URL}/${id}`, { status: newStatus });
            fetchBooks(); // Refresh the list
        } catch (error) {
            console.error("Error updating book", error);
        }
    };

    // DELETE: Remove from list
    const deleteBook = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
            fetchBooks(); // Refresh the list
        } catch (error) {
            console.error("Error deleting book", error);
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial' }}>
            <h1>My Book Recommendations & Read List</h1>
            
            {/* Create Form */}
            <form onSubmit={addBook} style={{ marginBottom: '20px' }}>
                <input 
                    type="text" 
                    placeholder="Book Title" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                />
                <input 
                    type="text" 
                    placeholder="Author" 
                    value={author} 
                    onChange={(e) => setAuthor(e.target.value)} 
                    required 
                />
                <button type="submit">Add to Read List</button>
            </form>

            {/* Read / Display List */}
            <ul style={{ listStyleType: 'none', padding: 0 }}>
                {books.map((book) => (
                    <li key={book._id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <strong>{book.title}</strong> by {book.author} <br />
                            <em>Status: {book.status}</em>
                        </div>
                        <div>
                            <button onClick={() => updateStatus(book._id, book.status)} style={{ marginRight: '10px' }}>
                                Update Status
                            </button>
                            <button onClick={() => deleteBook(book._id)} style={{ color: 'red' }}>
                                Delete
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default App;