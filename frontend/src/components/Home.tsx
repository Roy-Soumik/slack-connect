import React from 'react';
import axios from 'axios';

const Home: React.FC = () => {
  const handleConnectSlack = async () => {
    try {
      console.log('Connecting to Slack...');
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/auth/initiate`);
      console.log('Auth URL received:', response.data.authUrl);
      window.location.href = response.data.authUrl;
    } catch (error) {
      console.error('Failed to initiate Slack OAuth:', error);
      alert('Failed to connect to Slack. Please check your backend server.');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        textAlign: 'center', 
        padding: '40px', 
        backgroundColor: 'white', 
        borderRadius: '10px', 
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        maxWidth: '400px',
        width: '100%'
      }}>
        <h1 style={{ 
          color: '#333', 
          marginBottom: '20px',
          fontSize: '2rem' 
        }}>
          Slack Connect
        </h1>
        <p style={{ 
          color: '#666', 
          marginBottom: '30px',
          fontSize: '1rem',
          lineHeight: '1.5'
        }}>
          Connect your Slack workspace to send and schedule messages
        </p>
        <button 
          onClick={handleConnectSlack}
          style={{
            backgroundColor: '#4A154B',
            color: 'white',
            padding: '12px 24px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            cursor: 'pointer',
            fontWeight: 'bold',
            width: '100%',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#611f69'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#4A154B'}
        >
          Connect with Slack
        </button>
      </div>
    </div>
  );
};

export default Home;
