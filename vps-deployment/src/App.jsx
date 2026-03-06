import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      // In production, you'd typically just call '/api/download' 
      // if served from the same domain or an environment variable for the backend URL
      const backendUrl = process.env.REACT_APP_API_URL || 'http://localhost:3000';
      const response = await axios.post(`${backendUrl}/api/download`, { url });
      
      if (response.data.success) {
        setVideoUrl(response.data.videoUrl);
      } else {
        setError(response.data.error || 'Failed to get video URL');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while fetching the reel.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Instagram Reel Downloader</h1>
      <p>Paste the link to an Instagram reel below to download it.</p>
      
      <form onSubmit={handleDownload}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input 
            type="url" 
            placeholder="https://www.instagram.com/reel/..." 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            style={{ flex: 1, padding: '10px', fontSize: '16px' }}
          />
          <button 
            type="submit" 
            disabled={loading || !url}
            style={{ padding: '10px 20px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Processing...' : 'Download'}
          </button>
        </div>
      </form>

      {error && (
        <div style={{ color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#ffebee', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      {videoUrl && (
        <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}>
          <h3>Success!</h3>
          <a 
            href={videoUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              backgroundColor: '#4CAF50',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              marginTop: '10px'
            }}
          >
            Download Video
          </a>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
            (Right click the button and select "Save Link As..." if it opens in the browser)
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
