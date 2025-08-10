import React, { useState, useEffect } from 'react';
import { Calendar, Utensils, BarChart3, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import FoodSearch from './components/FoodSearch';
import AddFoodModal from './components/AddFoodModal';
import NutritionSummary from './components/NutritionSummary';
import { nutritionAPI } from './services/api';

function App() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dailySummary, setDailySummary] = useState({ entries: [], totals: {} });
  const [loading, setLoading] = useState(false);

  // Fetch daily summary when date changes
  useEffect(() => {
    fetchDailySummary();
  }, [selectedDate]);

  const fetchDailySummary = async () => {
    setLoading(true);
    try {
      const response = await nutritionAPI.getDailySummary(selectedDate);
      setDailySummary(response);
    } catch (error) {
      console.error('Error fetching daily summary:', error);
      setDailySummary({ entries: [], totals: {} });
    } finally {
      setLoading(false);
    }
  };

  const handleFoodSelect = (food) => {
    setSelectedFood(food);
    setIsModalOpen(true);
  };

  const handleFoodAdd = (entry) => {
    // Refresh the daily summary after adding food
    fetchDailySummary();
  };

  const handleDeleteEntry = async (entryId) => {
    if (!window.confirm('Are you sure you want to delete this food entry?')) {
      return;
    }

    try {
      await nutritionAPI.deleteEntry(entryId);
      fetchDailySummary();
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert('Failed to delete entry. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return format(date, 'MMM d, yyyy');
    }
  };

  const groupEntriesByMeal = (entries) => {
    const grouped = {};
    entries.forEach(entry => {
      const mealType = entry.meal_type || 'other';
      if (!grouped[mealType]) {
        grouped[mealType] = [];
      }
      grouped[mealType].push(entry);
    });
    return grouped;
  };

  const mealTypeOrder = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];
  const mealTypeNames = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snacks',
    other: 'Other'
  };

  const groupedEntries = groupEntriesByMeal(dailySummary.entries || []);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <Utensils size={32} />
            <h1>Nutrition Tracker</h1>
          </div>
          <p className="subtitle">Track your daily nutrition with Indian and Western foods</p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {/* Date Selector */}
          <div className="date-section">
            <div className="date-selector">
              <Calendar size={20} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="date-input"
              />
              <span className="date-display">{formatDate(selectedDate)}</span>
            </div>
          </div>

          {/* Food Search */}
          <section className="search-section">
            <h2>Add Food to Your Day</h2>
            <FoodSearch onFoodSelect={handleFoodSelect} />
          </section>

          {/* Nutrition Summary */}
          <section className="summary-section">
            <div className="section-header">
              <BarChart3 size={24} />
              <h2>Daily Nutrition Summary</h2>
            </div>
            <NutritionSummary totals={dailySummary.totals} loading={loading} />
          </section>

          {/* Food Entries */}
          <section className="entries-section">
            <h2>Foods Logged {formatDate(selectedDate)}</h2>
            
            {loading ? (
              <div className="loading-state">Loading your food entries...</div>
            ) : Object.keys(groupedEntries).length > 0 ? (
              <div className="meals-container">
                {mealTypeOrder
                  .filter(mealType => groupedEntries[mealType])
                  .map(mealType => (
                    <div key={mealType} className="meal-group">
                      <h3 className="meal-title">{mealTypeNames[mealType]}</h3>
                      <div className="meal-entries">
                        {groupedEntries[mealType].map(entry => (
                          <div key={entry.id} className="food-entry">
                            <div className="entry-info">
                              <div className="food-name">
                                {entry.food_name}
                                {entry.brand && <span className="brand"> • {entry.brand}</span>}
                              </div>
                              <div className="entry-details">
                                {entry.quantity_grams}g • {Math.round(entry.calories)} cal • 
                                {Math.round(entry.protein)}g protein • {Math.round(entry.carbs)}g carbs • {Math.round(entry.fat)}g fat
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="delete-button"
                              title="Delete entry"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="empty-state">
                <Utensils size={48} />
                <h3>No foods logged yet</h3>
                <p>Start by searching and adding foods above to track your nutrition!</p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Add Food Modal */}
      <AddFoodModal
        food={selectedFood}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedFood(null);
        }}
        onAdd={handleFoodAdd}
      />

      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
            sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          background-color: #f8fafc;
          line-height: 1.6;
        }

        .app {
          min-height: 100vh;
        }

        .app-header {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          padding: 32px 0;
          text-align: center;
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .logo h1 {
          font-size: 32px;
          font-weight: 700;
        }

        .subtitle {
          font-size: 18px;
          opacity: 0.9;
        }

        .app-main {
          padding: 40px 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .date-section {
          display: flex;
          justify-content: center;
        }

        .date-selector {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 16px 20px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }

        .date-input {
          border: none;
          font-size: 16px;
          color: #1e293b;
          background: transparent;
        }

        .date-input:focus {
          outline: none;
        }

        .date-display {
          font-weight: 600;
          color: #1e293b;
        }

        .search-section {
          text-align: center;
        }

        .search-section h2 {
          margin-bottom: 24px;
          color: #1e293b;
          font-size: 28px;
          font-weight: 600;
        }

        .summary-section {
          margin: 40px 0;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
          color: #1e293b;
        }

        .section-header h2 {
          font-size: 28px;
          font-weight: 600;
        }

        .entries-section h2 {
          margin-bottom: 24px;
          color: #1e293b;
          font-size: 28px;
          font-weight: 600;
        }

        .loading-state {
          text-align: center;
          padding: 40px;
          color: #64748b;
          font-style: italic;
        }

        .meals-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .meal-group {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }

        .meal-title {
          background: #f8fafc;
          padding: 16px 24px;
          color: #1e293b;
          font-size: 20px;
          font-weight: 600;
          border-bottom: 1px solid #e2e8f0;
        }

        .meal-entries {
          padding: 0;
        }

        .food-entry {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-bottom: 1px solid #f1f5f9;
        }

        .food-entry:last-child {
          border-bottom: none;
        }

        .entry-info {
          flex: 1;
        }

        .food-name {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 4px;
        }

        .brand {
          color: #64748b;
          font-weight: normal;
        }

        .entry-details {
          color: #64748b;
          font-size: 14px;
        }

        .delete-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          color: #ef4444;
          transition: all 0.2s ease;
        }

        .delete-button:hover {
          background-color: #fef2f2;
          color: #dc2626;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #64748b;
        }

        .empty-state svg {
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .empty-state h3 {
          margin-bottom: 8px;
          color: #374151;
          font-size: 24px;
        }

        .empty-state p {
          font-size: 16px;
        }

        @media (max-width: 768px) {
          .container {
            padding: 0 16px;
            gap: 24px;
          }

          .logo h1 {
            font-size: 24px;
          }

          .subtitle {
            font-size: 16px;
          }

          .search-section h2,
          .section-header h2,
          .entries-section h2 {
            font-size: 24px;
          }

          .food-entry {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .delete-button {
            align-self: flex-end;
          }
        }
      `}</style>
    </div>
  );
}

export default App;