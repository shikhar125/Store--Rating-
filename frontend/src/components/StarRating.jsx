import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, onRatingChange, interactive = false, size = 'md' }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizes[size]} ${
            star <= rating
              ? 'text-yellow-400 fill-yellow-400'
              : 'text-gray-300'
          } ${
            interactive 
              ? 'cursor-pointer hover:text-yellow-400 transition-colors duration-200' 
              : ''
          }`}
          onClick={() => interactive && onRatingChange && onRatingChange(star)}
        />
      ))}
      {!interactive && (
        <span className="ml-2 text-sm text-gray-600">
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  );
};

export default StarRating;