

import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import './FinalDashboard.css';
import wwlogo from '../ww.png';

// Coupon print function using Electron IPC
const handlePrintCoupon = async (printData: any) => {
  console.log('handlePrintCoupon called with:', printData);
  if ((window as any).require) {
    try {
      const { ipcRenderer } = (window as any).require('electron');
      const result = await ipcRenderer.invoke('print-coupon', printData);
      if (result.success) {
        console.log('Coupon printed successfully');
      } else {
        console.error('Print failed:', result.error);
      }
    } catch (error) {
      console.error('Error printing coupon:', error);
    }
  } else {
    console.log('Not running in Electron - skipping print');
  }
};

interface FinalDashboardProps {
  summaryData: any;
  userData: any;
  onComplete?: (printData?: any) => void;
  onOrderValueUpdate?: (orderValue: string, storeName?: string) => void;
}

const FinalDashboard: React.FC<FinalDashboardProps> = ({ summaryData, userData, onComplete, onOrderValueUpdate }) => {
  const [animatedAAA, setAnimatedAAA] = useState(0);
  const [animatedAA, setAnimatedAA] = useState(0);
  const [showUnitsPerWeek, setShowUnitsPerWeek] = useState(false);
  const [showGrowth, setShowGrowth] = useState(false);
  const [showPentaMetrics, setShowPentaMetrics] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState<number>(Math.max(1, parseInt(summaryData?.sold || summaryData?.Sold || '3')));
  const [agreed, setAgreed] = useState<boolean>(false);

  // Debug logging
  console.log('FinalDashboard rendered with:', { summaryData, userData });
  console.log('Penta data:', {
    sold: summaryData?.sold,
    displayed: summaryData?.displayed, 
    unpacked: summaryData?.unpacked,
    Sold: summaryData?.Sold,
    Displayed: summaryData?.Displayed,
    Unpacked: summaryData?.Unpacked
  });
  console.log('SOH data:', {
    '23597SOH': summaryData?.['23597SOH'],
    '425291SOH': summaryData?.['425291SOH']
  });

  useEffect(() => {
    if (summaryData) {
      const targetAAA = parseInt(summaryData['MAX AAA 16PK']) || 0;
      const targetAA = parseInt(summaryData['MAX AA 16PK']) || 0;
      const steps = 60;
      const stepDuration = 2000 / steps;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        setAnimatedAAA(Math.floor(targetAAA * easeOut));
        setAnimatedAA(Math.floor(targetAA * easeOut));
        
        if (currentStep >= steps) {
          clearInterval(interval);
          setAnimatedAAA(targetAAA);
          setAnimatedAA(targetAA);
          // Show units per week after main values complete
          setTimeout(() => setShowUnitsPerWeek(true), 300);
          // Show growth percentage after units per week
          setTimeout(() => setShowGrowth(true), 800);
          // Show penta metrics after growth (much later)
          setTimeout(() => setShowPentaMetrics(true), 3000);
        }
      }, stepDuration);
      
      return () => clearInterval(interval);
    }
  }, [summaryData]);

  // Update order quantity when summaryData changes
  useEffect(() => {
    if (summaryData) {
      const soldValue = parseInt(summaryData?.sold || summaryData?.Sold || '3');
      setOrderQuantity(Math.max(1, soldValue));
    }
  }, [summaryData]);

  const handleNext = async () => {
    if (!agreed) return;

    try {
      // Fetch store data for printing coupon
      const response = await fetch(`http://localhost:5001/api/sales?state=${summaryData?.state}&store=${summaryData?.storeName}`);
      const storeData = await response.json();
      const data = storeData[0] || {};

      // Prepare print data for coupon
      const printData = {
        name: userData?.fullName || '',
        store: summaryData?.storeName || userData?.store || '',
        storeNumber: userData?.storeNo || summaryData?.number || data?.storeNumber || '',
        state: summaryData?.state || userData?.state || data?.state || '',
        role: userData?.position || '',
        sold: data?.sold || summaryData?.sold || summaryData?.Sold || '',
        displayed: data?.displayed || summaryData?.displayed || summaryData?.Displayed || '',
        unpacked: data?.unpacked || summaryData?.unpacked || summaryData?.Unpacked || '',
        maxAASales: data?.['MAX AA 16PK $'] || summaryData?.['MAX AA 16PK $'] || '',
        maxAAUnits: data?.['MAX AA 16PK'] || summaryData?.['MAX AA 16PK'] || '',
        maxAAASales: data?.['MAX AAA 16PK $'] || summaryData?.['MAX AAA 16PK $'] || '',
        maxAAAUnits: data?.['MAX AAA 16PK'] || summaryData?.['MAX AAA 16PK'] || '',
        totalSales: data?.['Total Sales'] || summaryData?.['Total Sales'] || '',
        totalUnits: data?.['Total Units'] || summaryData?.['Total Units'] || '',
        salesGrowth: data?.['Sales % growth vs last year'] || summaryData?.['Sales % growth vs last year'] || '',
        unitsGrowth: data?.['Units % growth vs last year'] || summaryData?.['Units % growth vs last year'] || '',
        upwAAA: summaryData?.['Units per Store per weekAAA'] || '0',
        upwAA: summaryData?.['Units per Store per weekAA'] || '0',
        weeksInStockAAA: summaryData?.['Weeks in stock AAA'] || '0',
        weeksInStockAA: summaryData?.['Weeks in stock AA'] || '0',
        sohAAA: summaryData?.['425291SOH'] || '0',
        sohAA: summaryData?.['23597SOH'] || '0',
        orderQuantity,
        thankYou: true // flag for thank you coupon
      };

      // Update XML with order value and store name
      if (onOrderValueUpdate) {
        onOrderValueUpdate(orderQuantity.toString(), summaryData?.storeName);
      }

      // Debug logging
      console.log('Print data being sent:', printData);
      console.log('Store data from API:', data);
      console.log('Summary data:', summaryData);

      // Call Electron print function - DISABLED, print happens on Complete button
      // if ((window as any).require) {
      //   try {
      //     const { ipcRenderer } = (window as any).require('electron');
      //     const result = await ipcRenderer.invoke('print-coupon', printData);
      //     if (result.success) {
      //       console.log('Thank you coupon printed successfully');
      //     } else {
      //       console.error('Print failed:', result.error);
      //     }
      //   } catch (ipcError) {
      //     console.error('IPC Error:', ipcError);
      //   }
      // } else {
      //   console.log('Not running in Electron - skipping print');
      // }

      // Don't print yet - pass the print data to thank you screen
      // The print will happen when user clicks Complete on thank you screen
      if (onComplete) {
        onComplete(printData);
      }
    } catch (error) {
      console.error('Error preparing print data:', error);
      if (onComplete) {
        onComplete(null);
      }
    }
  };

  // Calculate border color based on weeks in stock
  const getBorderColor = () => {
    const weeksAAA = parseFloat(summaryData?.['Weeks in stock AAA'] || '0');
    const weeksAA = parseFloat(summaryData?.['Weeks in stock AA'] || '0');
    
    // Check if either is less than 2 (green)
    if (weeksAAA < 2 || weeksAA < 2) {
      return '#28a745'; // Green
    }
    // Check if either is greater than 4 (red)
    if (weeksAAA > 4 || weeksAA > 4) {
      return '#dc3545'; // Red
    }
    // Otherwise 2-4 range (orange)
    return '#ffc107'; // Orange
  };

  // Calculate color for individual weeks in stock value
  const getWeeksColor = (weeks: number) => {
    if (weeks < 2) {
      return '#28a745'; // Green
    }
    if (weeks > 4) {
      return '#dc3545'; // Red
    }
    return '#ffc107'; // Orange (2-4 range)
  };

  // Fallback if no data
  if (!summaryData) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-white-container">
          <div className="dashboard-header">
            <h1>Loading Final Dashboard...</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-white-container">
        <div className="dashboard-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="dashboard-logo" />
          </div>
          <h1>{summaryData?.storeName?.toUpperCase() || `STORE ${userData.storeNo}`}, {summaryData?.state || 'UNKNOWN'}</h1>
          <p>4 weeks (Focus period 04/12/2024 - 31/12/2024)</p>
        </div>
      
        <div className="dashboard-main-content">
          <div className="penta-content">
            {/* Penta Bin Hero Image */}
            <div className="penta-hero-section">
              <img 
                src="/products/penta.png" 
                alt="Penta Bin Hero" 
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  maxHeight: '400px',
                  objectFit: 'contain'
                }}
              />
            </div>
            
            {/* Penta Bin Data */}
            <div className="penta-data-section">
              <div className="penta-tiles">
                <div className="penta-tile">
                  <div className="penta-tile-value">{summaryData?.sold || summaryData?.Sold || '0'}</div>
                  <div className="penta-tile-description">Penta Bins Bought<br />2024</div>
                </div>
                <div className="penta-tile">
                  <div className="penta-tile-value">{summaryData?.displayed || summaryData?.Displayed || '0'}</div>
                  <div className="penta-tile-description">Penta Bins Displayed<br />2024</div>
                </div>
                <div className="penta-tile-wrapper">
                  <div className="penta-tile" style={{ border: `3px solid ${getBorderColor()}` }}>
                    <div className="penta-tile-value">{orderQuantity}</div>
                    <div className="penta-tile-description">Penta Bin Order<br />2025</div>
                  </div>
                  <div className="penta-tile-arrows">
                    <button 
                      className="penta-arrow-up"
                      onClick={() => setOrderQuantity(Math.min(100, orderQuantity + 1))}
                      style={{ background: getBorderColor() }}
                    >
                      &#9650;
                    </button>
                    <button 
                      className="penta-arrow-down"
                      onClick={() => setOrderQuantity(Math.max(1, orderQuantity - 1))}
                      style={{ background: getBorderColor() }}
                    >
                      &#9660;
                    </button>
                  </div>
                </div>
              </div>
              
              {/* AA and AAA Cards */}
              <div className="aa-aaa-cards">
                <div className="product-card">
                  <h3>MAX AA 16PK</h3>
                  <div className="product-metric">
                    <div className="metric-label">Units per Store per Week</div>
                    <div className="metric-value">{summaryData?.['Units per Store per weekAA'] || '0'}</div>
                  </div>
                  <div className="product-metric">
                    <div className="metric-label">
                      {parseFloat(summaryData?.['Weeks in stock AA'] || '0') > 6 ? '⚠️ Check Cover' : 'Weeks Cover'}
                    </div>
                    <div 
                      className="metric-value" 
                      style={{ color: getWeeksColor(parseFloat(summaryData?.['Weeks in stock AA'] || '0')) }}
                    >
                      {parseFloat(summaryData?.['Weeks in stock AA'] || '0').toFixed(2)}
                    </div>
                  </div>
                  <div className="soh-value">
                    SOH 10/10: {summaryData?.['425291SOH'] || '0'}
                  </div>
                </div>
                
                <div className="product-card">
                  <h3>MAX AAA 16PK</h3>
                  <div className="product-metric">
                    <div className="metric-label">Units per Store per Week</div>
                    <div className="metric-value">{summaryData?.['Units per Store per weekAAA'] || '0'}</div>
                  </div>
                  <div className="product-metric">
                    <div className="metric-label">
                      {parseFloat(summaryData?.['Weeks in stock AAA'] || '0') > 6 ? '⚠️ Check Cover' : 'Weeks Cover'}
                    </div>
                    <div 
                      className="metric-value" 
                      style={{ color: getWeeksColor(parseFloat(summaryData?.['Weeks in stock AAA'] || '0')) }}
                    >
                      {parseFloat(summaryData?.['Weeks in stock AAA'] || '0').toFixed(2)}
                    </div>
                  </div>
                  <div className="soh-value">
                    SOH 10/10: {summaryData?.['23597SOH'] || '0'}
                  </div>
                </div>
              </div>
              
              {/* Recommendation Section */}
              <div className="recommendation-section">
                <div className="recommendation-card">
                  <h2 className="recommendation-header">
                    Order Recommendation
                  </h2>
                  
                  <div className="recommendation-text">
                    Based on previous sales and stock on hand we recommend you order <strong>{orderQuantity}</strong> Penta Bins in 2025 = <strong>{orderQuantity * 48}</strong> × AA and <strong>{orderQuantity * 36}</strong> × AAA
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
                    Check to proceed
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

      <div className="dashboard-actions">
        <button 
          onClick={handleNext}
          disabled={!agreed}
          className="large-btn"
        >
          NEXT
        </button>
      </div>
      </div>
    </div>
  );
};

export default FinalDashboard;
