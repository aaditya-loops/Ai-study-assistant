import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FileUpload from '../components/FileUpload.jsx';
import SummaryView from '../components/SummaryView.jsx';
import QuizView from '../components/QuizView.jsx';
import FlashcardView from '../components/FlashcardView.jsx';
import api from '../services/api.js';

const Notes = () => {
    const [summary, setSummary] = useState('');
    const [questions, setQuestions] = useState([]);
    const [flashcards, setFlashcards] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isDemo, setIsDemo] = useState(!localStorage.getItem('gemini_api_key'));

    useEffect(() => {
        const check = () => setIsDemo(!localStorage.getItem('gemini_api_key'));
        const interval = setInterval(check, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleUploadSuccess = async (content) => {
        setIsLoading(true);
        setError('');
        setSummary('');
        setQuestions([]);
        setFlashcards([]);

        try {
            // Single API call — generates all three at once, uses only 1 Gemini request
            const { data } = await api.post('/summaries/generate-all', { text: content });
            setSummary(data.summary || '');
            setQuestions(data.quiz || []);
            setFlashcards(data.flashcards || []);
        } catch (err) {
            console.error("Failed to generate study aids:", err);
            const msg = err.response?.data?.error || err.message || 'There was an error generating the study materials.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            {/* Demo mode banner */}
            {isDemo && (
                <div style={{
                    background: '#fffbeb',
                    border: '1px solid #fcd34d',
                    borderRadius: '0.75rem',
                    padding: '0.9rem 1.25rem',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                }}>
                    <span style={{ color: '#92400e', fontSize: '0.9rem' }}>
                        🎭 <strong>Demo Mode</strong> — You'll see mock responses. Add your Gemini API key for real AI results.
                    </span>
                    <Link to="/settings" style={{
                        background: '#f59e0b',
                        color: '#fff',
                        padding: '6px 14px',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textDecoration: 'none'
                    }}>Add API Key →</Link>
                </div>
            )}
            <FileUpload onUploadSuccess={handleUploadSuccess} />
            {isLoading && <div className="card">Generating your study aids...</div>}
            {error && <p className="error-message">{error}</p>}
            <div className="results-container">
                <SummaryView summary={summary} />
                <QuizView questions={questions} quizTitle="Generated Quiz" />
                <FlashcardView flashcards={flashcards} isGenerated={true} />
            </div>
        </div>
    );
};

export default Notes;
