import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  LabelList
} from 'recharts';
import './Dashboard.css';
import wwlogo from '../ww.png';

interface UserData {
  fullName: string;
  storeNo: string;
  position?: string;
}

interface DashboardProps {
  userData: UserData;
  onComplete?: (data: any) => void;
  summaryData?: any;
  showOnlyAAA?: boolean;
  showOnlyAA?: boolean;
}

const EXCLUDED_COLUMNS = ['id', 'Store no.', 'Store name', 'State'];
const NEW_CATEGORIES: string[] = [];
const COLORS = ['#FF6B35', '#4ECDC4', '#45B7D1'];

// Penta Bin unit constants
const PENTA_BIN_AA_UNITS = 48;
const PENTA_BIN_AAA_UNITS = 36;

const Dashboard: React.FC<DashboardProps> = ({ userData, onComplete, summaryData: propSummaryData, showOnlyAAA, showOnlyAA }) => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [metricColumns, setMetricColumns] = useState<string[]>([]);
  const [animatedAAA, setAnimatedAAA] = useState(0);
  const [animatedAA, setAnimatedAA] = useState(0);
  const [showGrowth, setShowGrowth] = useState(false);
  const [showUnitsPerWeek, setShowUnitsPerWeek] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      // Use passed summaryData if available, otherwise fetch
      let storeData;
      if (propSummaryData) {
        storeData = propSummaryData;
      } else {
        const storeResponse = await axios.get(`http://localhost:5001/api/store-data/${userData.storeNo}`);
        storeData = storeResponse.data;
      }

      // Create a single row of data for the store
    const storeRow = {
      'Number': storeData.storeNo,
      'Store': storeData.storeName,
      'State': storeData.state,
      'Sold': storeData.sold,
      'Displayed': storeData.displayed,
      'Unpacked': storeData.unpacked
    };
      
      setSalesData([storeRow]);
      setSummaryData(storeData);

      // Use the new categories instead of detecting dynamically
      setMetricColumns(NEW_CATEGORIES);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userData.storeNo]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Count-up animation effect
  useEffect(() => {
    if (summaryData) {
      const targetAAA = parseInt(summaryData['MAX AAA 16PK']) || 0;
      const targetAA = parseInt(summaryData['MAX AA 16PK']) || 0;
      console.log('Animation starting - targetAAA:', targetAAA, 'targetAA:', targetAA, 'showOnlyAAA:', showOnlyAAA, 'showOnlyAA:', showOnlyAA);
      
      const duration = 2000; // 2 seconds
      const steps = 60; // 60 steps for smooth animation
      const stepDuration = duration / steps;
      
      let currentStep = 0;
      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        const easeOut = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        
        const newAAA = Math.floor(targetAAA * easeOut);
        const newAA = Math.floor(targetAA * easeOut);
        setAnimatedAAA(newAAA);
        setAnimatedAA(newAA);
        if (showOnlyAA) console.log('AA Animation step:', currentStep, 'newAA:', newAA);
        if (showOnlyAAA) console.log('AAA Animation step:', currentStep, 'newAAA:', newAAA);
        
        if (currentStep >= steps) {
          clearInterval(interval);
          setAnimatedAAA(targetAAA);
          setAnimatedAA(targetAA);
          // Show units per week after main values complete
          setTimeout(() => setShowUnitsPerWeek(true), 300);
          // Show growth percentage after units per week
          setTimeout(() => setShowGrowth(true), 800);
        }
      }, stepDuration);
      
      return () => clearInterval(interval);
    }
  }, [summaryData]);

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  // Transform data to convert percentage strings to numbers for chart
  const transformDataForChart = (data: any[]) => {
    return data.map(row => {
      const transformedRow = { ...row };
      metricColumns.forEach(col => {
        if (transformedRow[col] !== undefined && transformedRow[col] !== null) {
          const val = transformedRow[col];
          if (typeof val === 'string') {
            if (val.includes('%')) {
              const numVal = parseFloat(val.replace('%', ''));
              transformedRow[col] = isNaN(numVal) ? 0 : numVal / 100;
            } else {
              const numVal = parseFloat(val);
              transformedRow[col] = isNaN(numVal) ? 0 : numVal;
            }
          } else if (typeof val === 'number') {
            transformedRow[col] = val;
          } else {
            transformedRow[col] = 0;
          }
        } else {
          transformedRow[col] = 0;
        }
      });
      return transformedRow;
    });
  };

  const chartData = transformDataForChart(salesData);
  
  // Debug logging
  console.log('Original salesData sample:', salesData.slice(0, 2));
  console.log('Transformed chartData sample:', chartData.slice(0, 2));
  console.log('Metric columns:', metricColumns);

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="dashboard-logo" />
          </div>
          <h1>Loading Dashboard...</h1>
        </div>
        
        <div className="loading-categories">
          <h2>Loading Armor All Performance Data</h2>
          <div className="loading-cards">
            {NEW_CATEGORIES.map((category, idx) => {
              const categoryDisplayNames = {
                'ARMOR ALL BASE': 'Armor All Base',
                'Ultra Shield': 'Ultra Shield',
                'FRAGRANCE': 'Fragrance',
                'BATTERY': 'Battery',
                'LIGHTS': 'Lights'
              };
              
              return (
                <div 
                  className="loading-card" 
                  key={category}
                  style={{ 
                    animationDelay: `${idx * 0.2}s`,
                    '--category-color': idx === 0 ? '#FF6B35' : 
                                       idx === 1 ? '#4ECDC4' : 
                                       idx === 2 ? '#45B7D1' : 
                                       idx === 3 ? '#96CEB4' : '#FFEAA7'
                  } as React.CSSProperties}
                >
                  <div className="loading-card-title">
                    {categoryDisplayNames[category as keyof typeof categoryDisplayNames]}
                  </div>
                  <div className="loading-spinner"></div>
                  <div className="loading-text">Loading data...</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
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
          <div className="dashboard-cards-column">
            {/* Penta Bin Unit Calculations */}
            <div className="summary-cards">
              {/* AAA Units Card */}
              {(!showOnlyAA) && (
              <div className="card category-card dashboard-unit-card" style={{ 
                animationDelay: '0s',
                background: 'linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%)',
                backgroundImage: 'url(/products/aaa.png)',
                backgroundSize: 'auto 90%',
                backgroundPosition: 'calc(35% - 200px) center',
                backgroundRepeat: 'no-repeat',
                minHeight: '360px'
              }}>
                <div className="card-header" style={{
                  position: 'absolute',
                  top: '20px',
                  left: '30%',
                  zIndex: 10
                }}>
                  <h2 style={{ color: 'black', fontSize: '1.8rem', fontWeight: '700' }}>Energizer MAX AAA - Value Pack (16 pack)</h2>
                </div>
                <div className="card-left-content">
                </div>
                <div className="card-right-content">
                  <div className="main-value-section">
                    <div className="main-value">
                      {animatedAAA.toLocaleString()}
                    </div>
                    <div className="main-value-label">
                      Units
                    </div>
                    {showUnitsPerWeek && (
                      <div className="units-per-week" style={{
                        fontSize: '1.8rem',
                        color: '#333',
                        fontWeight: '800',
                        marginTop: '10px',
                        opacity: 0,
                        animation: 'fadeInUp 0.6s ease-out forwards'
                      }}>
                        <span style={{ fontSize: '2.2rem', fontWeight: '900' }}>{summaryData?.['Units per Store per weekAAA'] || 0}</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: '600', marginLeft: '8px' }}>Units per week</span>
                      </div>
                    )}
                  </div>

                  {/* Growth percentage in bottom right */}
                  {showGrowth && (
                    <div className="growth-indicator" style={{
                      position: 'absolute',
                      bottom: '20px',
                      right: '10px',
                      textAlign: 'right',
                      zIndex: 2
                    }}>
                      <div className="growth-value" style={{
                        fontSize: '2rem',
                        fontWeight: '700',
                        color: ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? '#28a745' : 
                               ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? '#dc3545' : '#ffc107',
                        marginBottom: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '10px'
                      }}>
                        <span>{((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100).toFixed(1)}%</span>
                        <div className={`arrow-indicator ${((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? 'positive' : ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? 'negative' : 'neutral'}`}>
                          {((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? '↑' : 
                           ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? '↓' : '−'}
                        </div>
                      </div>
                      <div className="growth-description" style={{
                        fontSize: '1.2rem',
                        color: '#666',
                        fontWeight: '500'
                      }}>
                        Units % growth vs last year
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* AA Units Card */}
              {(!showOnlyAAA) && (
              <div className="card category-card dashboard-unit-card" style={{ 
                animationDelay: '0.1s',
                background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)',
                backgroundImage: 'url(/products/aa.png)',
                backgroundSize: 'auto 90%',
                backgroundPosition: 'calc(35% - 200px) center',
                backgroundRepeat: 'no-repeat',
                minHeight: '360px'
              }}>
                <div className="card-header" style={{
                  position: 'absolute',
                  top: '20px',
                  left: '30%',
                  zIndex: 10
                }}>
                  <h2 style={{ color: 'black', fontSize: '1.8rem', fontWeight: '700' }}>Energizer MAX AA - Value Pack (16 pack)</h2>
                </div>
                <div className="card-left-content">
                </div>
                <div className="card-right-content">
                  <div className="main-value-section">
                    <div className="main-value">
                      {animatedAA.toLocaleString()}
                    </div>
                    <div className="main-value-label">
                      Units
                    </div>
                    {showUnitsPerWeek && (
                      <div className="units-per-week" style={{
                        fontSize: '1.8rem',
                        color: '#333',
                        fontWeight: '800',
                        marginTop: '10px',
                        opacity: 0,
                        animation: 'fadeInUp 0.6s ease-out forwards'
                      }}>
                        <span style={{ fontSize: '2.2rem', fontWeight: '900' }}>{summaryData?.['Units per Store per weekAA'] || 0}</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: '600', marginLeft: '8px' }}>Units per week</span>
                      </div>
                    )}
                  </div>

                  {/* Growth percentage in bottom right */}
                  {showGrowth && (
                    <div className="growth-indicator" style={{
                      position: 'absolute',
                      bottom: '20px',
                      right: '10px',
                      textAlign: 'right',
                      zIndex: 2
                    }}>
                      <div className="growth-value" style={{
                        fontSize: '2rem',
                        fontWeight: '700',
                        color: ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? '#28a745' : 
                               ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? '#dc3545' : '#ffc107',
                        marginBottom: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '10px'
                      }}>
                        <span>{((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100).toFixed(1)}%</span>
                        <div className={`arrow-indicator ${((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? 'positive' : ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? 'negative' : 'neutral'}`}>
                          {((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) > 0 ? '↑' : 
                           ((parseFloat(summaryData?.['Units % growth vs last year']) || 0) * 100) < 0 ? '↓' : '−'}
                        </div>
                      </div>
                      <div className="growth-description" style={{
                        fontSize: '1.2rem',
                        color: '#666',
                        fontWeight: '500'
                      }}>
                        Units % growth vs last year
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}
            </div>

            {/* Category Cards */}
            <div className="summary-cards">
              {NEW_CATEGORIES.map((category, idx) => {
                // Debug: Log available columns
                if (idx === 0) {
                  console.log('Available columns in salesData:', salesData.length > 0 ? Object.keys(salesData[0]) : 'No data');
                }
                
                // Calculate average percentage for this category
                const values = salesData
                  .map(row => {
                    console.log(`Looking for category "${category}" in row:`, row);
                    return row[category];
                  })
                  .filter(val => val && val !== '')
                  .map(val => {
                    // Handle percentage strings like "52%" or decimal values
                    if (typeof val === 'string') {
                      if (val.includes('%')) {
                        return parseFloat(val.replace('%', '')) / 100;
                      }
                      return parseFloat(val);
                    }
                    return parseFloat(val);
                  })
                  .filter(val => !isNaN(val));
                
                const avgPercentage = values.length > 0 
                  ? values.reduce((sum, val) => sum + val, 0) / values.length 
                  : 0;

                const categoryDisplayNames = {
                  'ARMOR ALL BASE': 'Armor All Base',
                  'Ultra Shield': 'Ultra Shield',
                  'FRAGRANCE': 'Fragrance',
                  'BATTERY': 'Battery',
                  'LIGHTS': 'Lights'
                };

                const productImages = {
                  'ARMOR ALL BASE': '/products/aabase.png',
                  'Ultra Shield': '/products/ushield.png',
                  'FRAGRANCE': '/products/fragrance.png',
                  'BATTERY': '/products/batteries.png',
                  'LIGHTS': '/products/lights.png'
                };

                return (
                  <div 
                    className="card category-card" 
                    key={category} 
                    style={{ 
                      animationDelay: `${idx * 0.1}s`,
                      backgroundImage: `url(${productImages[category as keyof typeof productImages]})`,
                      backgroundSize: '19.2%',
                      backgroundPosition: 'calc(35% + 120px) center',
                      backgroundRepeat: 'no-repeat',
                      backgroundOpacity: '0.5'
                    } as React.CSSProperties}
                  >
                    <div className="card-left-content">
                      <h3 className={`category-title category-${idx + 1}`}>
                        {categoryDisplayNames[category as keyof typeof categoryDisplayNames]}
                      </h3>

                    </div>
                    <div className="card-right-content">
                      <div className={`card-value animated-value ${avgPercentage > 0 ? 'positive' : avgPercentage < 0 ? 'negative' : 'neutral'}`}>
                        <span className="value-number">{formatPercentage(avgPercentage)}</span>
                        <div className="card-indicator">
                          {avgPercentage > 0 && (
                            <div className="arrow-up">↑</div>
                          )}
                          {avgPercentage === 0 && (
                            <div className="arrow-neutral">−</div>
                          )}
                          {avgPercentage < 0 && (
                            <div className="arrow-down">↓</div>
                          )}
                        </div>
                      </div>
                                          <div className="card-subtitle">
                      Performance FY24 vs FY25
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button 
            onClick={() => {
              if (onComplete) {
                onComplete({ salesData, metricColumns, summaryData });
              }
            }} 
            className="large-btn"
          >
            NEXT
          </button>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
