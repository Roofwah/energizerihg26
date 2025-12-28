import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import wwlogo from '../ww.png';

interface RecommendationStepProps {
  summaryData: any;
  userData: any;
  onComplete?: () => void;
}

const RecommendationStep: React.FC<RecommendationStepProps> = ({ summaryData, userData, onComplete }) => {
  const [orderQuantity, setOrderQuantity] = useState<number>(3);
  const [agreed, setAgreed] = useState<boolean>(false);

  const handleNext = () => {
    if (agreed && onComplete) {
      onComplete();
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-white-container">
        <div className="dashboard-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="dashboard-logo" />
          </div>
          <h1>Recommendation</h1>
        </div>

        <div className="dashboard-main-content">
          <div className="dashboard-cards-column">
            <div className="summary-cards">
              {/* Recommendation Card */}
              <div className="recommendation-card">
                <h2 className="recommendation-header">
                  Order Recommendation
                </h2>
                
                <div className="recommendation-text">
                  Based on previous sales and stock on hand<br />
                  we recommend you order
                </div>
                
                <div className="recommendation-input-container">
                  <button 
                    className="recommendation-arrow-down"
                    onClick={() => setOrderQuantity(Math.max(0, orderQuantity - 1))}
                  >
                    ↓
                  </button>
                  <input
                    type="number"
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(parseInt(e.target.value) || 0)}
                    className="recommendation-input"
                    min="0"
                    max="100"
                  />
                  <button 
                    className="recommendation-arrow-up"
                    onClick={() => setOrderQuantity(Math.min(100, orderQuantity + 1))}
                  >
                    ↑
                  </button>
                </div>
                
                <div className="recommendation-text">
                  Penta Bins in 2025
                </div>

                <div className="recommendation-user-info">
                  <strong>{userData?.fullName}</strong>, <strong>{summaryData?.storeName || `Store ${userData?.storeNo}`}</strong> <strong>{userData?.position}</strong>
                </div>
                
                <label className="recommendation-checkbox">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="recommendation-checkbox-input"
                  />
                  I agree to this recommendation
                </label>

                <div className="dashboard-actions">
                  <button 
                    className="large-btn" 
                    onClick={handleNext}
                    disabled={!agreed}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationStep;
