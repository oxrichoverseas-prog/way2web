'use client';

import { useState, useEffect } from 'react';

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Check if already loaded in this session
    if (sessionStorage.getItem('preloaded')) {
      setVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setVisible(false);
        sessionStorage.setItem('preloaded', '1');
      }, 400);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.6s ease-out',
        pointerEvents: fadeOut ? 'none' : 'all',
      }}
    >
      {/* Logo with pulse animation */}
      <div
        style={{
          width: 240,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'preloader-pulse 1.5s ease-in-out infinite',
        }}
      >
        {/* Preloader image removed */}
      </div>



      {/* Subtitle */}
      <div
        style={{
          marginTop: 8,
          fontSize: 12,
          fontWeight: 500,
          color: '#94a3b8',
          letterSpacing: 2,
          textTransform: 'uppercase',
          animation: 'preloader-fade-in 0.8s ease-out 0.6s both',
        }}
      >
        Your Path to Education
      </div>

      {/* Loading bar */}
      <div
        style={{
          marginTop: 36,
          width: 200,
          height: 3,
          borderRadius: 3,
          background: 'rgba(29,93,155,0.1)',
          overflow: 'hidden',
          animation: 'preloader-fade-in 0.8s ease-out 0.8s both',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 3,
            background: 'linear-gradient(90deg, #1D5D9B, #DCA441, #1D5D9B)',
            backgroundSize: '200% 100%',
            animation: 'preloader-bar 1.4s ease-in-out infinite',
          }}
        />
      </div>

      <style>{`
        @keyframes preloader-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        @keyframes preloader-fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes preloader-bar {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
