
import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingProps {
  rating: number; // 0-5
  onRate: (rating: number) => void;
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({ rating, onRate, className = "" }) => {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= (hoverRating || rating);
        
        return (
          <button
            key={starValue}
            onClick={() => onRate(starValue)}
            onMouseEnter={() => setHoverRating(starValue)}
            onMouseLeave={() => setHoverRating(0)}
            className="p-1 transition-transform duration-150 ease-in-out hover:scale-125 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full"
            aria-label={`Rate ${starValue} stars`}
          >
            <Star
              className={`w-6 h-6 transition-colors duration-200 ${
                isFilled ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
