import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Loader } from 'lucide-react';
import { nutritionAPI } from '../services/api';

const FoodSearch = ({ onFoodSelect }) => {
  const [query, setQuery] = useState('');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const searchRef = useRef(null);
  const resultsRef = useRef(null);

  // Debounced search
  useEffect(() => {
    const searchFoods = async () => {
      if (query.trim().length < 2) {
        setFoods([]);
        setShowResults(false);
        return;
      }

      setLoading(true);
      try {
        const response = await nutritionAPI.searchFoods(query.trim(), 8);
        setFoods(response.foods || []);
        setShowResults(true);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Search error:', error);
        setFoods([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchFoods, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Hide results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!showResults || foods.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < foods.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < foods.length) {
          handleFoodSelect(foods[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowResults(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleFoodSelect = (food) => {
    onFoodSelect(food);
    setQuery('');
    setShowResults(false);
    setSelectedIndex(-1);
  };

  const formatNutrition = (food) => {
    return `${Math.round(food.calories_per_100g)}cal • ${Math.round(food.protein_per_100g)}g protein • ${Math.round(food.carbs_per_100g)}g carbs`;
  };

  return (
    <div className="food-search" ref={searchRef}>
      <div className="search-input-container">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          placeholder="Search for food (e.g., chicken, roti, apple, dal)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && setShowResults(true)}
          className="search-input"
        />
        {loading && <Loader className="loading-icon" size={20} />}
      </div>

      {showResults && (
        <div className="search-results" ref={resultsRef}>
          {foods.length > 0 ? (
            foods.map((food, index) => (
              <div
                key={`${food.name}-${food.source}-${index}`}
                className={`search-result-item ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => handleFoodSelect(food)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="food-info">
                  <div className="food-name">
                    {food.name}
                    {food.brand && <span className="food-brand"> • {food.brand}</span>}
                    <span className="food-source">{food.source}</span>
                  </div>
                  <div className="food-nutrition">{formatNutrition(food)}</div>
                  {food.food_category && (
                    <div className="food-category">{food.food_category}</div>
                  )}
                </div>
                <Plus size={16} className="add-icon" />
              </div>
            ))
          ) : query.length >= 2 && !loading ? (
            <div className="no-results">
              No foods found for "{query}". Try searching for:
              <ul>
                <li>Indian foods: roti, dal, paneer, idli, dosa</li>
                <li>Western foods: chicken, rice, apple, bread</li>
              </ul>
            </div>
          ) : null}
        </div>
      )}

      <style jsx>{`
        .food-search {
          position: relative;
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
        }

        .search-input-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-input {
          width: 100%;
          padding: 16px 20px 16px 50px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 16px;
          background-color: white;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .search-icon {
          position: absolute;
          left: 16px;
          color: #64748b;
          z-index: 1;
        }

        .loading-icon {
          position: absolute;
          right: 16px;
          color: #3b82f6;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .search-results {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          max-height: 400px;
          overflow-y: auto;
          z-index: 1000;
          margin-top: 4px;
        }

        .search-result-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          cursor: pointer;
          border-bottom: 1px solid #f1f5f9;
          transition: background-color 0.2s ease;
        }

        .search-result-item:last-child {
          border-bottom: none;
        }

        .search-result-item:hover,
        .search-result-item.selected {
          background-color: #f8fafc;
        }

        .food-info {
          flex: 1;
        }

        .food-name {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 2px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .food-brand {
          color: #64748b;
          font-weight: normal;
          font-size: 14px;
        }

        .food-source {
          background-color: #e2e8f0;
          color: #475569;
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
          font-weight: 500;
        }

        .food-nutrition {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 2px;
        }

        .food-category {
          color: #64748b;
          font-size: 12px;
          font-style: italic;
        }

        .add-icon {
          color: #3b82f6;
          opacity: 0.7;
          transition: opacity 0.2s ease;
        }

        .search-result-item:hover .add-icon {
          opacity: 1;
        }

        .no-results {
          padding: 20px;
          text-align: center;
          color: #64748b;
        }

        .no-results ul {
          margin-top: 8px;
          text-align: left;
          color: #475569;
        }

        .no-results li {
          margin: 4px 0;
        }
      `}</style>
    </div>
  );
};

export default FoodSearch;