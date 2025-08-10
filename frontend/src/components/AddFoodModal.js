import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { nutritionAPI } from '../services/api';

const AddFoodModal = ({ food, isOpen, onClose, onAdd }) => {
  const [quantity, setQuantity] = useState(100);
  const [mealType, setMealType] = useState('other');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setQuantity(100);
      setMealType('other');
    }
  }, [isOpen, food]);

  if (!isOpen || !food) return null;

  const calculateNutrition = () => {
    const multiplier = quantity / 100;
    return {
      calories: Math.round(food.calories_per_100g * multiplier * 10) / 10,
      protein: Math.round(food.protein_per_100g * multiplier * 10) / 10,
      carbs: Math.round(food.carbs_per_100g * multiplier * 10) / 10,
      fat: Math.round(food.fat_per_100g * multiplier * 10) / 10,
      fiber: Math.round((food.fiber_per_100g || 0) * multiplier * 10) / 10,
      sugar: Math.round((food.sugar_per_100g || 0) * multiplier * 10) / 10,
      sodium: Math.round((food.sodium_per_100g || 0) * multiplier * 1000) / 1000,
    };
  };

  const nutrition = calculateNutrition();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (quantity <= 0) return;

    setLoading(true);
    try {
      const foodData = {
        food_name: food.name,
        brand: food.brand || '',
        quantity_grams: quantity,
        calories_per_100g: food.calories_per_100g,
        protein_per_100g: food.protein_per_100g,
        carbs_per_100g: food.carbs_per_100g,
        fat_per_100g: food.fat_per_100g,
        fiber_per_100g: food.fiber_per_100g || 0,
        sugar_per_100g: food.sugar_per_100g || 0,
        sodium_per_100g: food.sodium_per_100g || 0,
        meal_type: mealType,
        date: new Date().toISOString().split('T')[0]
      };

      const response = await nutritionAPI.addFood(foodData);
      onAdd(response.entry);
      onClose();
    } catch (error) {
      console.error('Error adding food:', error);
      alert('Failed to add food. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Food to Your Day</h2>
          <button onClick={onClose} className="close-button">
            <X size={24} />
          </button>
        </div>

        <div className="food-details">
          <h3>{food.name}</h3>
          {food.brand && <p className="brand">{food.brand}</p>}
          {food.food_category && <p className="category">{food.food_category}</p>}
          <span className="source-badge">{food.source}</span>
        </div>

        <form onSubmit={handleSubmit} className="add-food-form">
          <div className="form-group">
            <label htmlFor="quantity">Quantity (grams)</label>
            <input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseFloat(e.target.value) || 0))}
              min="1"
              step="1"
              required
              className="quantity-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="meal-type">Meal Type</label>
            <select
              id="meal-type"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              className="meal-select"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="nutrition-preview">
            <h4>Nutrition for {quantity}g:</h4>
            <div className="nutrition-grid">
              <div className="nutrition-item">
                <span className="value">{nutrition.calories}</span>
                <span className="label">Calories</span>
              </div>
              <div className="nutrition-item">
                <span className="value">{nutrition.protein}g</span>
                <span className="label">Protein</span>
              </div>
              <div className="nutrition-item">
                <span className="value">{nutrition.carbs}g</span>
                <span className="label">Carbs</span>
              </div>
              <div className="nutrition-item">
                <span className="value">{nutrition.fat}g</span>
                <span className="label">Fat</span>
              </div>
              {nutrition.fiber > 0 && (
                <div className="nutrition-item">
                  <span className="value">{nutrition.fiber}g</span>
                  <span className="label">Fiber</span>
                </div>
              )}
              {nutrition.sugar > 0 && (
                <div className="nutrition-item">
                  <span className="value">{nutrition.sugar}g</span>
                  <span className="label">Sugar</span>
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button type="submit" disabled={loading || quantity <= 0} className="add-button">
              <Plus size={16} />
              {loading ? 'Adding...' : 'Add to Day'}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-content {
          background: white;
          border-radius: 16px;
          padding: 24px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .modal-header h2 {
          margin: 0;
          color: #1e293b;
          font-size: 24px;
          font-weight: 600;
        }

        .close-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          border-radius: 8px;
          color: #64748b;
          transition: all 0.2s ease;
        }

        .close-button:hover {
          background-color: #f1f5f9;
          color: #1e293b;
        }

        .food-details {
          margin-bottom: 24px;
          padding: 16px;
          background-color: #f8fafc;
          border-radius: 12px;
          position: relative;
        }

        .food-details h3 {
          margin: 0 0 4px 0;
          color: #1e293b;
          font-size: 20px;
          font-weight: 600;
        }

        .brand {
          margin: 0 0 4px 0;
          color: #64748b;
          font-size: 14px;
        }

        .category {
          margin: 0 0 8px 0;
          color: #64748b;
          font-size: 14px;
          font-style: italic;
        }

        .source-badge {
          position: absolute;
          top: 16px;
          right: 16px;
          background-color: #e2e8f0;
          color: #475569;
          font-size: 10px;
          padding: 4px 8px;
          border-radius: 6px;
          text-transform: uppercase;
          font-weight: 500;
        }

        .add-food-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 500;
          color: #374151;
          font-size: 14px;
        }

        .quantity-input,
        .meal-select {
          padding: 12px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 16px;
          transition: border-color 0.2s ease;
        }

        .quantity-input:focus,
        .meal-select:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .nutrition-preview {
          padding: 16px;
          background-color: #f8fafc;
          border-radius: 12px;
        }

        .nutrition-preview h4 {
          margin: 0 0 12px 0;
          color: #1e293b;
          font-size: 16px;
          font-weight: 600;
        }

        .nutrition-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
          gap: 12px;
        }

        .nutrition-item {
          text-align: center;
          padding: 8px;
          background-color: white;
          border-radius: 8px;
        }

        .nutrition-item .value {
          display: block;
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
        }

        .nutrition-item .label {
          display: block;
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          margin-top: 2px;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 8px;
        }

        .cancel-button {
          padding: 12px 24px;
          border: 2px solid #e2e8f0;
          background: white;
          color: #64748b;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .cancel-button:hover {
          border-color: #cbd5e1;
          color: #475569;
        }

        .add-button {
          padding: 12px 24px;
          border: none;
          background: #3b82f6;
          color: white;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .add-button:hover:not(:disabled) {
          background: #2563eb;
        }

        .add-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default AddFoodModal;