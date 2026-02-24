import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserLogin() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // ✅ Username validation (alphabets & spaces only)
    if (!username.trim()) {
      setError('Please enter your name');
      return;
    }
    if (username.trim().length < 3) {
      setError('Name must be at least 3 characters long');
      return;
    }
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(username.trim())) {
      setError('Name can contain only alphabets and spaces');
      return;
    }

    // ✅ Email validation
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/api/user/check-or-create/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: username.trim(),
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('userName', username.trim());
        localStorage.setItem('userEmail', email.trim());
        localStorage.setItem('userId', email.trim());

        console.log('✅ User logged in:', data);
        navigate('/menu');
      } else {
        setError(data.error || 'Failed to log in. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundImage: 'url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&q=80")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      padding: '40px 20px',
      position: 'relative',
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.5) 50%, rgba(0, 0, 0, 0.7) 100%)',
      zIndex: 1,
    },
    glowOrb: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      background: 'radial-gradient(circle, rgba(218, 165, 32, 0.2) 0%, rgba(218, 165, 32, 0.08) 40%, transparent 70%)',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 2,
      pointerEvents: 'none',
      animation: 'pulse 6s ease-in-out infinite',
    },
    loginBox: {
      position: 'relative',
      zIndex: 10,
      background: 'rgba(255, 255, 255, 0.98)',
      backdropFilter: 'blur(20px)',
      padding: '50px 40px',
      borderRadius: '24px',
      boxShadow: '0 25px 70px rgba(0, 0, 0, 0.6), 0 0 120px rgba(218, 165, 32, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
      width: '100%',
      maxWidth: '480px',
      animation: 'slideUp 0.6s ease-out',
      border: '1px solid rgba(218, 165, 32, 0.2)',
    },
    backButton: {
      position: 'absolute',
      top: '30px',
      left: '30px',
      zIndex: 20,
      background: 'rgba(255, 255, 255, 0.15)',
      backdropFilter: 'blur(10px)',
      border: '2px solid rgba(255, 255, 255, 0.5)',
      color: 'white',
      padding: '12px 24px',
      borderRadius: '50px',
      cursor: 'pointer',
      fontSize: '1rem',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
    },
    title: {
      fontFamily: '"Playfair Display", serif',
      fontSize: '2.8rem',
      fontWeight: '900',
      color: '#1a1a1a',
      marginBottom: '10px',
      textAlign: 'center',
      letterSpacing: '-1.5px',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #333 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    subtitle: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '1rem',
      color: '#666',
      marginBottom: '40px',
      textAlign: 'center',
      fontWeight: '400',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    },
    label: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '0.95rem',
      fontWeight: '600',
      color: '#2c2c2c',
      marginLeft: '5px',
      letterSpacing: '0.3px',
    },
    input: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '1rem',
      padding: '18px 22px',
      borderRadius: '14px',
      border: '2px solid #e0e0e0',
      outline: 'none',
      transition: 'all 0.3s ease',
      background: '#fff',
      color: '#1a1a1a',
    },
    error: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '0.9rem',
      color: '#dc2626',
      background: '#fee2e2',
      padding: '14px 18px',
      borderRadius: '10px',
      marginBottom: '10px',
      textAlign: 'center',
      border: '1px solid #fecaca',
      fontWeight: '500',
    },
    loginButton: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '1.1rem',
      fontWeight: '700',
      padding: '20px',
      borderRadius: '14px',
      border: 'none',
      background: 'linear-gradient(135deg, #DAA520 0%, #B8860B 100%)',
      color: 'white',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginTop: '10px',
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      boxShadow: '0 6px 20px rgba(218, 165, 32, 0.35)',
      position: 'relative',
      overflow: 'hidden',
    },
    icon: {
      fontSize: '3.5rem',
      marginBottom: '20px',
      textAlign: 'center',
      animation: 'float 3s ease-in-out infinite',
    },
    loadingSpinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '3px solid rgba(255, 255, 255, 0.3)',
      borderTop: '3px solid white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      marginRight: '10px',
    },
  };

  const getInputStyle = (fieldName) => {
    if (focusedField === fieldName) {
      return {
        ...styles.input,
        borderColor: '#DAA520',
        boxShadow: '0 0 0 4px rgba(218, 165, 32, 0.12)',
        transform: 'translateY(-2px)',
      };
    }
    return styles.input;
  };

  const getButtonStyle = () => {
    return {
      ...styles.loginButton,
      opacity: (!username || !email || loading) ? 0.6 : 1,
      cursor: (!username || !email || loading) ? 'not-allowed' : 'pointer',
    };
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=Poppins:wght@300;400;500;600;700&display=swap');
          
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(40px) scale(0.95);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          @keyframes pulse {
            0%, 100% {
              opacity: 0.6;
              transform: translate(-50%, -50%) scale(1);
            }
            50% {
              opacity: 1;
              transform: translate(-50%, -50%) scale(1.15);
            }
          }

          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-10px);
            }
          }

          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          .login-button:hover:not(:disabled) {
            transform: translateY(-3px);
            box-shadow: 0 10px 30px rgba(218, 165, 32, 0.5);
          }

          .login-button:active:not(:disabled) {
            transform: translateY(-1px);
          }

          .back-button:hover {
            background: rgba(255, 255, 255, 0.25);
            borderColor: rgba(255, 255, 255, 0.8);
            transform: translateX(-5px);
          }

          input:hover {
            border-color: #c0c0c0;
          }

          @media (max-width: 768px) {
            .login-box {
              padding: 45px 35px !important;
              max-width: 90% !important;
            }
            .login-title {
              font-size: 2.3rem !important;
            }
            .back-button {
              top: 20px !important;
              left: 20px !important;
              padding: 10px 20px !important;
              font-size: 0.95rem !important;
            }
          }

          @media (max-width: 480px) {
            .login-box {
              padding: 40px 30px !important;
              max-width: 95% !important;
              border-radius: 20px !important;
            }
            .login-title {
              font-size: 2rem !important;
            }
            .login-icon {
              font-size: 3rem !important;
            }
            .glow-orb {
              width: 400px !important;
              height: 400px !important;
            }
          }
        `}
      </style>

      <div style={styles.container}>
        <div style={styles.overlay}></div>
        <div style={styles.glowOrb} className="glow-orb"></div>

        <button 
          style={styles.backButton}
          className="back-button"
          onClick={() => navigate('/')}
        >
          ← Back
        </button>

        <div style={styles.loginBox} className="login-box">
          <div style={styles.icon} className="login-icon">🍽️</div>
          <h1 style={styles.title} className="login-title">Welcome to Urban Feast!</h1>
          <p style={styles.subtitle}>Enter your details to explore our delicious menu</p>

          {error && <div style={styles.error}>{error}</div>}

          <form style={styles.form} onSubmit={handleLogin}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={username}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow only letters and spaces while typing
                  if (/^[A-Za-z\s]*$/.test(value)) {
                    setUsername(value);
                    setError('');
                  }
                }}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                style={getInputStyle('username')}
                maxLength={50}
                disabled={loading}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                style={getInputStyle('email')}
                maxLength={100}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              style={getButtonStyle()}
              className="login-button"
              disabled={!username || !email || loading}
            >
              {loading ? (
                <>
                  <span style={styles.loadingSpinner}></span>
                  Processing...
                </>
              ) : (
                'Continue to Menu'
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
