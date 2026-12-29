
import React from 'react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "h-12" }) => {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg 
        viewBox="0 0 400 150" 
        className="w-full h-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* "Op" Text */}
        <text 
          x="10" 
          y="85" 
          fontFamily="'Inter', 'Arial Black', sans-serif" 
          fontWeight="900" 
          fontSize="90" 
          fill="#FEDC1A"
          letterSpacing="-4"
        >
          Op
        </text>

        {/* Shopping Cart Icon */}
        <g transform="translate(120, 10) scale(0.8)">
          {/* Handle - Kept yellow for visibility but restored original simple path */}
          <path 
            d="M5 12 C 10 5, 40 5, 42 18 L 52 48" 
            stroke="#FEDC1A" 
            strokeWidth="12" 
            strokeLinecap="round" 
          />
          {/* Basket Bars */}
          <rect x="40" y="45" width="72" height="10" rx="5" fill="#FEDC1A" />
          <rect x="45" y="60" width="62" height="10" rx="5" fill="#F27B21" />
          <rect x="50" y="75" width="52" height="10" rx="5" fill="#E54B25" />
          {/* Wheels */}
          <circle cx="58" cy="100" r="9" fill="#FEDC1A" />
          <circle cx="94" cy="100" r="9" fill="#FEDC1A" />
        </g>

        {/* "rent" Text */}
        <text 
          x="215" 
          y="85" 
          fontFamily="'Inter', 'Arial Black', sans-serif" 
          fontWeight="900" 
          fontSize="90" 
          fill="#FEDC1A"
          letterSpacing="-4"
        >
          rent
        </text>

        {/* Tagline: WHY BUY TAKE RENT */}
        <g transform="translate(0, 118)">
          {/* Left Decorative Line */}
          <line x1="10" y1="10" x2="75" y2="10" stroke="#FEDC1A" strokeWidth="2.5" />
          
          <text 
            x="200" 
            y="18" 
            fontFamily="'Inter', sans-serif" 
            fontWeight="800" 
            fontSize="23" 
            fill="#FEDC1A"
            letterSpacing="1"
            textAnchor="middle"
          >
            WHY BUY TAKE RENT
          </text>
          
          {/* Right Decorative Line */}
          <line x1="325" y1="10" x2="390" y2="10" stroke="#FEDC1A" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
};

export default Logo;
