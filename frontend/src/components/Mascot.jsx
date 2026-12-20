import React from 'react';

/**
 * Maskot AI Pegawai Kantor "Koko" — gaya soft pixel Y2K.
 * Tanpa background kotak agar karakter berdiri bersih di atas permukaan apa pun.
 * Ekspresi: 'greeting' | 'thinking' | 'happy' | 'cheering'
 */
export default function Mascot({
  mood = 'greeting',
  size = 84,
  label = 'Koko AI, asisten karier kantor',
  className = '',
}) {
  const renderFace = () => {
    switch (mood) {
      case 'thinking':
        return (
          <>
            <rect x="24" y="24" width="4" height="4" rx="1" fill="#241D18" />
            <rect x="38" y="24" width="4" height="4" rx="1" fill="#241D18" />
            <rect x="26" y="24.5" width="1.5" height="1.5" rx="0.5" fill="#FFFFFF" />
            <rect x="40" y="24.5" width="1.5" height="1.5" rx="0.5" fill="#FFFFFF" />
            <rect x="29" y="33.5" width="6" height="2.4" rx="1" fill="#241D18" />
            <circle cx="53" cy="13" r="2.4" fill="#FFE14D" stroke="#241D18" strokeWidth="1.4" />
            <circle cx="58" cy="7.5" r="3.2" fill="#DCE8FF" stroke="#241D18" strokeWidth="1.4" />
          </>
        );
      case 'happy':
        return (
          <>
            <path d="M23 26.5C24.2 24.4 26.8 24.4 28 26.5" stroke="#241D18" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M36 26.5C37.2 24.4 39.8 24.4 41 26.5" stroke="#241D18" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="20" y="29.5" width="4.5" height="2.6" rx="1.3" fill="#FF85B8" />
            <rect x="39.5" y="29.5" width="4.5" height="2.6" rx="1.3" fill="#FF85B8" />
            <path d="M27.5 32.5C29.5 35.8 34.5 35.8 36.5 32.5" stroke="#241D18" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </>
        );
      case 'cheering':
        return (
          <>
            <rect x="23.5" y="24.5" width="4.2" height="4.2" rx="1.2" fill="#241D18" />
            <rect x="36.3" y="24.5" width="4.2" height="4.2" rx="1.2" fill="#241D18" />
            <rect x="24.5" y="25.2" width="1.6" height="1.6" rx="0.6" fill="#FFE14D" />
            <rect x="37.3" y="25.2" width="1.6" height="1.6" rx="0.6" fill="#FFE14D" />
            <rect x="20" y="30" width="4.5" height="2.5" rx="1.2" fill="#FF85B8" />
            <rect x="39.5" y="30" width="4.5" height="2.5" rx="1.2" fill="#FF85B8" />
            <path d="M28 32.5H36C35.5 36 28.5 36 28 32.5Z" fill="#DF1B6C" stroke="#241D18" strokeWidth="1.5" />
          </>
        );
      case 'greeting':
      default:
        return (
          <>
            <rect x="23.5" y="24.5" width="4" height="4.2" rx="1.2" fill="#241D18" />
            <rect x="36.5" y="24.5" width="4" height="4.2" rx="1.2" fill="#241D18" />
            <rect x="24.5" y="25.2" width="1.4" height="1.4" rx="0.5" fill="#FFFFFF" />
            <rect x="37.5" y="25.2" width="1.4" height="1.4" rx="0.5" fill="#FFFFFF" />
            <rect x="20" y="29.5" width="4.2" height="2.5" rx="1.2" fill="#FFA6CC" />
            <rect x="39.8" y="29.5" width="4.2" height="2.5" rx="1.2" fill="#FFA6CC" />
            <path d="M28.5 33C30.2 35 33.8 35 35.5 33" stroke="#241D18" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          </>
        );
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 64 60" width={size} height={size} fill="none">
        {/* Tanpa kotak background — karakter berdiri bebas transparan */}
        <rect x="16" y="11" width="32" height="16" rx="6" fill="#3B2F27" />
        <rect x="25" y="8" width="11" height="5" rx="2.5" fill="#3B2F27" />
        <rect x="18" y="18" width="28" height="21" rx="6" fill="#FFE4C9" stroke="#241D18" strokeWidth="1.8" />
        <path d="M18 21C18 18.8 19.8 17 22 17H42C44.2 17 46 18.8 46 21V22H35L32 19.5L29 22H18V21Z" fill="#3B2F27" />
        <rect x="21" y="22.5" width="9.5" height="7.5" rx="2.2" fill="rgba(220,232,255,0.45)" stroke="#241D18" strokeWidth="1.6" />
        <rect x="33.5" y="22.5" width="9.5" height="7.5" rx="2.2" fill="rgba(220,232,255,0.45)" stroke="#241D18" strokeWidth="1.6" />
        <path d="M30.5 26H33.5" stroke="#241D18" strokeWidth="1.6" />
        {renderFace()}
        <path
          d="M14 56V46.5C14 42.6 17.4 39.8 21.5 39.8H42.5C46.6 39.8 50 42.6 50 46.5V56H14Z"
          fill="#1F56D9"
          stroke="#241D18"
          strokeWidth="1.8"
        />
        <path d="M26 39.8L32 46.2L38 39.8H26Z" fill="#FFFFFF" stroke="#241D18" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M30.4 45.2H33.6L34.6 54H29.4L30.4 45.2Z" fill="#14B87A" stroke="#241D18" strokeWidth="1.4" />
        <rect x="38.5" y="46.5" width="6.5" height="5" rx="1" fill="#FFE14D" stroke="#241D18" strokeWidth="1.3" />
        {mood === 'greeting' && (
          <rect x="49" y="33" width="6.5" height="10.5" rx="3" fill="#FFE4C9" stroke="#241D18" strokeWidth="1.6" transform="rotate(14 49 33)" />
        )}
        {mood === 'cheering' && (
          <>
            <rect x="8.5" y="33" width="6.2" height="10.5" rx="3" fill="#FFE4C9" stroke="#241D18" strokeWidth="1.6" transform="rotate(-16 8.5 33)" />
            <rect x="49.5" y="33" width="6.2" height="10.5" rx="3" fill="#FFE4C9" stroke="#241D18" strokeWidth="1.6" transform="rotate(16 49.5 33)" />
          </>
        )}
      </svg>
    </div>
  );
}
