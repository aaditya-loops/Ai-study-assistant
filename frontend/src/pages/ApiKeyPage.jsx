import React, { useState, useEffect } from 'react';
import { FiKey, FiSave, FiTrash2, FiExternalLink, FiCheckCircle } from 'react-icons/fi';

const ApiKeyPage = () => {
    const [apiKey, setApiKey] = useState('');
    const [savedKey, setSavedKey] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('gemini_api_key') || '';
        setSavedKey(stored);
        setApiKey(stored);
    }, []);

    const handleSave = () => {
        const trimmed = apiKey.trim();
        localStorage.setItem('gemini_api_key', trimmed);
        setSavedKey(trimmed);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleClear = () => {
        localStorage.removeItem('gemini_api_key');
        setSavedKey('');
        setApiKey('');
    };

    const isDemo = !savedKey;

    return (
        <div>
            {/* Current Mode Banner */}
            <div className="card" style={{
                borderLeft: `4px solid ${isDemo ? '#f59e0b' : '#22c55e'}`,
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1.25rem 1.5rem'
            }}>
                <span style={{ fontSize: '1.5rem' }}>{isDemo ? '🎭' : '✅'}</span>
                <div>
                    <strong style={{ color: isDemo ? '#b45309' : '#15803d' }}>
                        {isDemo ? 'Demo Mode Active' : 'Live Mode Active'}
                    </strong>
                    <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {isDemo
                            ? 'You are seeing mock responses. Add your Gemini API key below to get real AI-generated results.'
                            : 'Your Gemini API key is set. You are getting real AI-generated summaries, quizzes, and flashcards.'}
                    </p>
                </div>
            </div>

            {/* API Key Input Card */}
            <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <FiKey size={22} color="var(--primary-color)" />
                    <h2 style={{ margin: 0 }}>Gemini API Key</h2>
                </div>

                <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
                    Paste your personal Gemini API key to enable real AI responses. Your key is stored only in your browser and never sent to any server other than Google's API.
                </p>

                <div className="form-group">
                    <label htmlFor="api-key">Your Gemini API Key</label>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <input
                            id="api-key"
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="Paste your key here..."
                            style={{ flex: 1 }}
                        />
                        <button onClick={handleSave} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FiSave /> Save Key
                        </button>
                    </div>
                </div>

                {saved && (
                    <p className="success-message" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FiCheckCircle /> API key saved successfully! Go to Generate Aids to try it.
                    </p>
                )}

                {savedKey && (
                    <button
                        onClick={handleClear}
                        style={{ backgroundColor: 'var(--danger-color)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <FiTrash2 /> Remove Key (switch to Demo Mode)
                    </button>
                )}
            </div>

            {/* How to get a key */}
            <div className="card">
                <h3 style={{ marginTop: 0 }}>How to get a free Gemini API key</h3>
                <ol style={{ color: 'var(--text-muted)', lineHeight: '2rem', paddingLeft: '1.25rem' }}>
                    <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)' }}>
                        Google AI Studio <FiExternalLink style={{ verticalAlign: 'middle' }} />
                    </a></li>
                    <li>Sign in with your Google account</li>
                    <li>Click <strong>"Create API key"</strong></li>
                    <li>Select any project from the dropdown</li>
                    <li>Copy the generated key and paste it above</li>
                </ol>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
                    The free tier gives you generous usage limits — more than enough for personal study use.
                </p>
            </div>

            {/* Demo Mode explanation */}
            <div className="card">
                <h3 style={{ marginTop: 0 }}>🎭 Just here to explore?</h3>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                    No problem! Without an API key, the app runs in <strong>Demo Mode</strong> — you'll see realistic mock responses for summaries, quizzes, and flashcards so you can experience the full workflow. All other features (saving quizzes, flashcard decks, profile) work exactly the same.
                </p>
            </div>
        </div>
    );
};

export default ApiKeyPage;
