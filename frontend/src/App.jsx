import React, { useState, useEffect } from 'react';
import axios from 'axios';

const App = () => {
    // Tab Navigation State
    const [activeTab, setActiveTab] = useState('discover'); // 'discover' or 'library'

    // State for CRUD Operations
    const [books, setBooks] = useState([]);
    const [customTitle, setCustomTitle] = useState('');
    const [customAuthor, setCustomAuthor] = useState('');

    // State for Recommendations (Multiple Genres)
    const [selectedGenres, setSelectedGenres] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    const API_URL = 'http://localhost:5000/api/books';

    const popularGenres = [
        "Fiction", "Science Fiction", "Fantasy", "Mystery & Detective", 
        "Thriller", "Romance", "Historical Fiction", "Biography & Autobiography", 
        "History", "Self-Help", "Computers & Technology", "Young Adult"
    ];

    // Fetch Read List on load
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

    // Add a book directly from recommendations or the custom form
    const addBook = async (title, author) => {
        try {
            const newBook = { title, author, status: 'Want to Read' };
            await axios.post(API_URL, newBook);
            fetchBooks();
            alert(`"${title}" added to your Read List!`);
        } catch (error) {
            console.error("Error adding book", error);
        }
    };

    // Handle Custom Form Submit
    const handleCustomAdd = (e) => {
        e.preventDefault();
        addBook(customTitle, customAuthor);
        setCustomTitle('');
        setCustomAuthor('');
    };

    // Update reading status
    const updateStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Want to Read' ? 'Reading' : 'Completed';
        try {
            await axios.put(`${API_URL}/${id}`, { status: newStatus });
            fetchBooks();
        } catch (error) {
            console.error("Error updating book", error);
        }
    };

    // Delete a book
    const deleteBook = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
            fetchBooks();
        } catch (error) {
            console.error("Error deleting book", error);
        }
    };

    // Toggle multiple genres on/off
    const toggleGenre = (genre) => {
        if (selectedGenres.includes(genre)) {
            setSelectedGenres(selectedGenres.filter(g => g !== genre));
        } else {
            setSelectedGenres([...selectedGenres, genre]);
        }
    };

    // Fetch AI Recommendations based on all selected genres
    const getRecommendations = async () => {
        if (selectedGenres.length === 0) return; 
        
        // Join the array into a single space-separated string for the Python model
        const genreQueryString = selectedGenres.join(' ');

        try {
            const response = await axios.get(`http://localhost:5000/api/recommend?genre=${genreQueryString}`);
            setRecommendations(response.data);
        } catch (error) {
            console.error("Error fetching recommendations", error);
        }
    };

    // Shared Styles
    const tabStyle = (tabName) => ({
        padding: '10px 20px',
        cursor: 'pointer',
        background: activeTab === tabName ? '#333' : '#ddd',
        color: activeTab === tabName ? 'white' : 'black',
        border: 'none',
        borderRadius: '5px 5px 0 0',
        marginRight: '5px',
        fontSize: '16px'
    });

    const genrePillStyle = (genre) => ({
        padding: '8px 12px',
        margin: '5px',
        cursor: 'pointer',
        border: '1px solid #333',
        borderRadius: '20px',
        background: selectedGenres.includes(genre) ? '#333' : 'transparent',
        color: selectedGenres.includes(genre) ? 'white' : '#333',
    });

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '900px', margin: '0 auto' }}>
            <h1>📚 Book Engine</h1>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', borderBottom: '2px solid #333', marginBottom: '20px' }}>
                <button style={tabStyle('discover')} onClick={() => setActiveTab('discover')}>
                    Discover & Recommend
                </button>
                <button style={tabStyle('library')} onClick={() => setActiveTab('library')}>
                    My Read List ({books.length})
                </button>
            </div>

            {/* ==========================================
                OPTION 1: DISCOVER TAB
            ========================================== */}
            {activeTab === 'discover' && (
                <div>
                    <h2>Select Genres (Pick one or multiple)</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', marginBottom: '15px' }}>
                        {popularGenres.map((genre, index) => (
                            <button 
                                key={index} 
                                onClick={() => toggleGenre(genre)} 
                                style={genrePillStyle(genre)}
                            >
                                {genre}
                            </button>
                        ))}
                    </div>
                    
                    <button 
                        onClick={getRecommendations}
                        disabled={selectedGenres.length === 0}
                        style={{ padding: '10px 20px', fontSize: '16px', background: selectedGenres.length > 0 ? '#007BFF' : '#ccc', color: 'white', border: 'none', borderRadius: '5px', cursor: selectedGenres.length > 0 ? 'pointer' : 'not-allowed' }}
                    >
                        Find Books
                    </button>

                    {/* Display Recommendations */}
                    {recommendations.length > 0 && (
                        <div style={{ marginTop: '30px' }}>
                            <h3>Recommended for you:</h3>
                            <div style={{ display: 'grid', gap: '15px' }}>
                                {recommendations.map((rec, index) => (
                                    <div key={index} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9f9f9' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 5px 0' }}>{rec.title}</h4>
                                            <span style={{ color: '#555' }}>by {rec.authors}</span><br/>
                                            <small>Rating: {rec.average_rating}/5 | Category: {rec.categories}</small>
                                        </div>
                                        <button 
                                            onClick={() => addBook(rec.title, rec.authors)}
                                            style={{ background: '#28a745', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                                        >
                                            + Add to List
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ==========================================
                OPTION 2: MY READ LIST TAB
            ========================================== */}
            {activeTab === 'library' && (
                <div>
                    {/* Optional Custom Manual Add Form */}
                    <div style={{ background: '#f1f1f1', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                        <h3>Manually Add a Book</h3>
                        <form onSubmit={handleCustomAdd} style={{ display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" placeholder="Book Title" required
                                value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} 
                                style={{ padding: '8px', flex: 1, borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                            <input 
                                type="text" placeholder="Author" required
                                value={customAuthor} onChange={(e) => setCustomAuthor(e.target.value)} 
                                style={{ padding: '8px', flex: 1, borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                            <button type="submit" style={{ padding: '8px 15px', cursor: 'pointer', background: '#333', color: 'white', border: 'none', borderRadius: '4px' }}>Add</button>
                        </form>
                    </div>

                    <h2>Your Saved Books</h2>
                    {books.length === 0 ? (
                        <p style={{ color: '#777' }}>Your list is empty. Head over to Discover to find some books!</p>
                    ) : (
                        <ul style={{ listStyleType: 'none', padding: 0 }}>
                            {books.map((book) => (
                                <li key={book._id} style={{ border: '1px solid #ccc', padding: '15px', margin: '10px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '5px' }}>
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0' }}>{book.title}</h4>
                                        <span style={{ color: '#555' }}>by {book.author}</span> <br />
                                        <span style={{ 
                                            display: 'inline-block', marginTop: '8px', padding: '3px 8px', borderRadius: '12px', fontSize: '12px',
                                            background: book.status === 'Completed' ? '#d4edda' : book.status === 'Reading' ? '#fff3cd' : '#e2e3e5'
                                        }}>
                                            Status: {book.status}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => updateStatus(book._id, book.status)} style={{ padding: '8px 12px', cursor: 'pointer', border: '1px solid #ccc', background: 'white', borderRadius: '4px' }}>
                                            Change Status
                                        </button>
                                        <button onClick={() => deleteBook(book._id)} style={{ color: 'white', background: '#dc3545', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                                            Remove
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
};

export default App;