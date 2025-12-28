import React from 'react';
import './Dashboard.css';
import wwlogo from '../ww.png';

interface UserData {
  fullName: string;
  storeNo: string;
  position?: string;
}

interface ConfirmationStepProps {
  summaryData: any;
  userData: UserData;
  onComplete?: () => void;
}

const ConfirmationStep: React.FC<ConfirmationStepProps> = ({ summaryData, userData, onComplete }) => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-white-container">
        <div className="dashboard-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="dashboard-logo" />
          </div>
          <h1>Confirmation</h1>
        </div>

        <div className="dashboard-main-content">
          <div className="dashboard-cards-column">
            <div className="summary-cards">
              {/* Confirmation Card */}
              <div className="confirmation-card">
                <h2 className="confirmation-header">
                  Thank you
                </h2>
                
                <div className="confirmation-text">
                  <strong>{userData?.fullName}</strong> of Woolworths <strong>{summaryData?.storeName || `Store ${userData?.storeNo}`}</strong>
                </div>
                
                <div className="confirmation-text">
                  we appreciate you stopping by the Energizer stand.
                </div>
                
                <div className="confirmation-text">
                  Please see printed coupon below to exchange for your 2025 Product Showbag.
                </div>
                
                <div className="confirmation-text">
                  We appreciate your support.
                </div>

                <div className="dashboard-actions">
                  <button 
                    className="large-btn" 
                    onClick={onComplete}
                  >
                    Finish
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

export default ConfirmationStep;
