import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const AuthSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      localStorage.setItem('slack_token', token);
      console.log('Authentication successful! Token stored:', token);

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } else {
      navigate('/');
    }
  }, [searchParams, navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      backgroundColor: '#1a1a1a',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Slack Connect</h1>
        <p>Setting up the application...</p>
        <div style={{ marginTop: '20px' }}>
          <div className="spinner">🔄</div>
        </div>
      </div>
    </div>
  );
};

export default AuthSuccess;
