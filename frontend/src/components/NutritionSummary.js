import React from 'react';
import { Activity, Zap, Beef, Wheat, Droplets } from 'lucide-react';

const NutritionSummary = ({ totals, loading }) => {
  if (loading) {
    return (
      <div className="nutrition-summary loading">
        <div className="loading-placeholder">Loading nutrition data...</div>
      </div>
    );
  }

  const macroTotalGrams = (totals?.protein || 0) + (totals?.carbs || 0) + (totals?.fat || 0);
  
  const calculatePercentage = (value) => {
    return macroTotalGrams > 0 ? Math.round((value / macroTotalGrams) * 100) : 0;
  };

  const proteinPercent = calculatePercentage(totals?.protein || 0);
  const carbsPercent = calculatePercentage(totals?.carbs || 0);
  const fatPercent = calculatePercentage(totals?.fat || 0);

  return (
    <div className="nutrition-summary">
      {/* Main Calories Display */}
      <div className="calories-display">
        <div className="calories-circle">
          <Zap className="calories-icon" size={32} />
          <div className="calories-number">{Math.round(totals?.calories || 0)}</div>
          <div className="calories-label">Calories</div>
        </div>
      </div>

      {/* Macronutrients Grid */}
      <div className="macros-grid">
        <div className="macro-card protein">
          <div className="macro-header">
            <Beef size={20} />
            <span>Protein</span>
          </div>
          <div className="macro-value">{Math.round(totals?.protein || 0)}g</div>
          <div className="macro-percentage">{proteinPercent}%</div>
          <div className="macro-bar">
            <div 
              className="macro-fill protein-fill" 
              style={{ width: `${proteinPercent}%` }}
            ></div>
          </div>
        </div>

        <div className="macro-card carbs">
          <div className="macro-header">
            <Wheat size={20} />
            <span>Carbs</span>
          </div>
          <div className="macro-value">{Math.round(totals?.carbs || 0)}g</div>
          <div className="macro-percentage">{carbsPercent}%</div>
          <div className="macro-bar">
            <div 
              className="macro-fill carbs-fill" 
              style={{ width: `${carbsPercent}%` }}
            ></div>
          </div>
        </div>

        <div className="macro-card fat">
          <div className="macro-header">
            <Droplets size={20} />
            <span>Fat</span>
          </div>
          <div className="macro-value">{Math.round(totals?.fat || 0)}g</div>
          <div className="macro-percentage">{fatPercent}%</div>
          <div className="macro-bar">
            <div 
              className="macro-fill fat-fill" 
              style={{ width: `${fatPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Additional Nutrients */}
      {((totals?.fiber || 0) > 0 || (totals?.sugar || 0) > 0 || (totals?.sodium || 0) > 0) && (
        <div className="additional-nutrients">
          <h4>Additional Nutrients</h4>
          <div className="nutrients-row">
            {(totals?.fiber || 0) > 0 && (
              <div className="nutrient-item">
                <span className="nutrient-label">Fiber</span>
                <span className="nutrient-value">{Math.round(totals.fiber * 10) / 10}g</span>
              </div>
            )}
            {(totals?.sugar || 0) > 0 && (
              <div className="nutrient-item">
                <span className="nutrient-label">Sugar</span>
                <span className="nutrient-value">{Math.round(totals.sugar * 10) / 10}g</span>
              </div>
            )}
            {(totals?.sodium || 0) > 0 && (
              <div className="nutrient-item">
                <span className="nutrient-label">Sodium</span>
                <span className="nutrient-value">{Math.round(totals.sodium * 1000)}mg</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Macro Distribution Pie Chart Visualization */}
      {macroTotalGrams > 0 && (
        <div className="macro-distribution">
          <h4>Macro Distribution</h4>
          <div className="pie-chart">
            <svg viewBox="0 0 42 42" className="donut">
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="3"
              />
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke="#ef4444"
                strokeWidth="3"
                strokeDasharray={`${proteinPercent} ${100 - proteinPercent}`}
                strokeDashoffset="25"
                className="protein-arc"
              />
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke="#3b82f6"
                strokeWidth="3"
                strokeDasharray={`${carbsPercent} ${100 - carbsPercent}`}
                strokeDashoffset={`${25 - proteinPercent}`}
                className="carbs-arc"
              />
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke="#eab308"
                strokeWidth="3"
                strokeDasharray={`${fatPercent} ${100 - fatPercent}`}
                strokeDashoffset={`${25 - proteinPercent - carbsPercent}`}
                className="fat-arc"
              />
            </svg>
            <div className="pie-center">
              <Activity size={20} />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .nutrition-summary {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }

        .nutrition-summary.loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 200px;
        }

        .loading-placeholder {
          color: #64748b;
          font-style: italic;
        }

        .calories-display {
          text-align: center;
          margin-bottom: 32px;
        }

        .calories-circle {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
        }

        .calories-icon {
          margin-bottom: 4px;
        }

        .calories-number {
          font-size: 36px;
          font-weight: 700;
          line-height: 1;
        }

        .calories-label {
          font-size: 14px;
          opacity: 0.9;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .macros-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .macro-card {
          padding: 20px;
          border-radius: 12px;
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
        }

        .macro-card.protein {
          border-left: 4px solid #ef4444;
        }

        .macro-card.carbs {
          border-left: 4px solid #3b82f6;
        }

        .macro-card.fat {
          border-left: 4px solid #eab308;
        }

        .macro-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: #374151;
          font-weight: 500;
        }

        .macro-value {
          font-size: 28px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 4px;
        }

        .macro-percentage {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 12px;
        }

        .macro-bar {
          width: 100%;
          height: 8px;
          background-color: #e2e8f0;
          border-radius: 4px;
          overflow: hidden;
        }

        .macro-fill {
          height: 100%;
          transition: width 0.3s ease;
          border-radius: 4px;
        }

        .protein-fill {
          background: linear-gradient(90deg, #ef4444, #dc2626);
        }

        .carbs-fill {
          background: linear-gradient(90deg, #3b82f6, #2563eb);
        }

        .fat-fill {
          background: linear-gradient(90deg, #eab308, #d97706);
        }

        .additional-nutrients {
          margin-bottom: 24px;
        }

        .additional-nutrients h4 {
          margin: 0 0 12px 0;
          color: #1e293b;
          font-size: 16px;
          font-weight: 600;
        }

        .nutrients-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        .nutrient-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px;
          background-color: #f8fafc;
          border-radius: 8px;
          min-width: 80px;
        }

        .nutrient-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          margin-bottom: 4px;
        }

        .nutrient-value {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
        }

        .macro-distribution {
          text-align: center;
        }

        .macro-distribution h4 {
          margin: 0 0 16px 0;
          color: #1e293b;
          font-size: 16px;
          font-weight: 600;
        }

        .pie-chart {
          position: relative;
          width: 120px;
          height: 120px;
          margin: 0 auto;
        }

        .donut {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .pie-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #64748b;
        }

        .protein-arc,
        .carbs-arc,
        .fat-arc {
          transition: stroke-dasharray 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default NutritionSummary;