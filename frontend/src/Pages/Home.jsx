import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  // ✅ 4K HD Quality Background Images (3840x2160 or higher)
  
  // Option 1: Bright Modern Restaurant - Natural Light (RECOMMENDED)
 // const bgUrl = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=3840&h=2160&q=100&fit=crop';
  
  // Option 2: Elegant Fine Dining Interior
  // const bgUrl = 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=3840&h=2160&q=100&fit=crop';
  
  // Option 3: Contemporary Cafe with Warm Lighting
   const bgUrl = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=3840&h=2160&q=100&fit=crop';
  
  // Option 4: Luxury Restaurant Interior
 // const bgUrl = 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=3840&h=2160&q=100&fit=crop';
  
  // Option 5: Bright Minimalist Dining Space
  //const bgUrl = 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=3840&h=2160&q=100&fit=crop';
  
  // Option 6: Upscale Modern Restaurant
  // const bgUrl = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=3840&h=2160&q=100&fit=crop';
  
  // Option 7: Vibrant Colorful Restaurant
  // const bgUrl = 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=3840&h=2160&q=100&fit=crop';
  
  // Option 8: Premium Fine Dining
  // const bgUrl = 'https://images.unsplash.com/photo-1592861956120-e524fc739696?w=3840&h=2160&q=100&fit=crop';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=Poppins:wght@400;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .home {
          min-height: 100vh;
          width: 100%;
          background-image: url("${bgUrl}");
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          background-attachment: fixed;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        /* Enhanced overlay with gradient */
        .overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(0, 0, 0, 0.45) 0%,
            rgba(0, 0, 0, 0.35) 50%,
            rgba(0, 0, 0, 0.45) 100%
          );
          backdrop-filter: blur(2px);
          z-index: 1;
        }

        /* Content wrapper */
        .content {
          position: relative;
          z-index: 2;
          text-align: center;
          padding: 2rem;
          max-width: 1200px;
          width: 100%;
        }

        /* Main heading */
        h1 {
          font-family: "Playfair Display", serif;
          font-size: clamp(3.5rem, 8vw, 7rem);
          font-weight: 900;
          color: #ffffff;
          margin-bottom: 1.5rem;
          letter-spacing: -2px;
          text-shadow: 
            0 4px 12px rgba(0, 0, 0, 0.8),
            0 8px 24px rgba(0, 0, 0, 0.5);
          animation: fadeInDown 1s ease-out;
          line-height: 1.1;
        }

        /* Subtitle */
        .subtitle {
          font-family: "Poppins", sans-serif;
          font-size: clamp(1rem, 2vw, 1.5rem);
          font-weight: 400;
          color: rgba(255, 255, 255, 0.95);
          margin-bottom: 3rem;
          letter-spacing: 2px;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
          animation: fadeIn 1.2s ease-out 0.2s backwards;
        }

        /* Button container */
        .buttons {
          display: flex;
          gap: 28px;
          justify-content: center;
          flex-wrap: wrap;
          animation: fadeInUp 1s ease-out 0.4s backwards;
        }

        /* Button styles */
        button {
          font-family: "Poppins", sans-serif;
          padding: 18px 48px;
          border-radius: 50px;
          border: 2px solid transparent;
          cursor: pointer;
          font-weight: 600;
          font-size: 1.1rem;
          letter-spacing: 0.5px;
          background: linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%);
          color: #1a1a1a;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 
            0 10px 30px rgba(0, 0, 0, 0.4),
            0 4px 12px rgba(0, 0, 0, 0.3);
          position: relative;
          overflow: hidden;
        }

        button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          transition: left 0.5s;
        }

        button:hover::before {
          left: 100%;
        }

        button:hover {
          transform: translateY(-6px) scale(1.05);
          box-shadow: 
            0 15px 40px rgba(0, 0, 0, 0.5),
            0 8px 20px rgba(0, 0, 0, 0.4);
          background: linear-gradient(135deg, #ffffff 0%, #e8e8e8 100%);
          border-color: rgba(255, 255, 255, 0.3);
        }

        button:active {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 
            0 8px 20px rgba(0, 0, 0, 0.4),
            0 4px 10px rgba(0, 0, 0, 0.3);
        }

        /* Different button variants */
        button:first-child {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #ffffff;
        }

        button:first-child:hover {
          background: linear-gradient(135deg, #5568d3 0%, #63408a 100%);
        }

        button:last-child {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: #ffffff;
        }

        button:last-child:hover {
          background: linear-gradient(135deg, #d97ee0 0%, #d94458 100%);
        }

        /* Animations */
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Decorative elements */
        .decorative-line {
          width: 80px;
          height: 3px;
          background: linear-gradient(90deg, transparent, #ffffff, transparent);
          margin: 2rem auto;
          animation: fadeIn 1.5s ease-out 0.3s backwards;
        }

        /* Mobile responsiveness */
        @media (max-width: 768px) {
          .home {
            background-attachment: scroll;
          }

          .buttons {
            flex-direction: column;
            gap: 20px;
          }
          
          button {
            width: 100%;
            max-width: 350px;
            padding: 16px 40px;
            font-size: 1rem;
          }

          h1 {
            font-size: clamp(2.5rem, 10vw, 4rem);
            letter-spacing: -1px;
          }

          .subtitle {
            font-size: 1rem;
            margin-bottom: 2rem;
          }
        }

        @media (max-width: 480px) {
          .content {
            padding: 1.5rem;
          }

          button {
            padding: 14px 32px;
          }
        }

        /* High DPI displays optimization */
        @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
          .home {
            background-image: url("${bgUrl}");
          }
        }
      `}</style>

      <div className="home">
        <div className="overlay"></div>

        <div className="content">
          <h1>Urban Feast</h1>
          <div className="decorative-line"></div>
          <p className="subtitle">DIGITAL CANTEEN EXPERIENCE</p>

          <div className="buttons">
            <button onClick={() => navigate('/user/login')}>
              User / Guest
            </button>
            <button onClick={() => navigate('/admin/login')}>
              Admin
            </button>
          </div>
        </div>
      </div>
    </>
  );
}