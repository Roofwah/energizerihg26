import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  LabelList
} from 'recharts';
import './DeepDive.css';
import wwlogo from '../ww.png';

interface UserData {
  fullName: string;
  storeNo: string;
  position?: string;
}

interface DeepDiveProps {
  userData: UserData;
  performanceData: any;
  onBack: () => void;
  onComplete: () => void;
}

const DEEP_DIVE_CATEGORIES = ['INTERIOR', 'WASH & PREP', 'WAX & SHINE', 'WHEEL & TYRE', 'GIFT BUCKETS'];
const COLORS = ['#FF6B35', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFD700'];

const DeepDive: React.FC<DeepDiveProps> = ({ 
  userData, 
  performanceData, 
  onBack, 
  onComplete 
}) => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDeepDiveData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const storeResponse = await axios.get(`http://localhost:5001/api/store-data/${userData.storeNo}`);
      const storeData = storeResponse.data;
      
      // Create mock data structure for compatibility
      setSalesData([{
        'Number': storeData.storeNo,
        'Store': storeData.storeName,
        'State': storeData.state,
        'Sold': storeData.sold,
        'Displayed': storeData.displayed,
        'Unpacked': storeData.unpacked
      }]);
      setSummaryData(storeData);
    } catch (err) {
      console.error('Error fetching deep dive data:', err);
      setError('Failed to load deep dive data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userData.storeNo]);

  useEffect(() => {
    fetchDeepDiveData();
  }, [fetchDeepDiveData]);

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  // Transform data to convert percentage strings to numbers for chart
  const transformDataForChart = (data: any[]) => {
    return data.map(row => {
      const transformedRow = { ...row };
      DEEP_DIVE_CATEGORIES.forEach(col => {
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

  if (loading) {
    return (
      <div className="deepdive-container">
        <div className="loading-spinner">
          <div className="spinner">
            <div className="spinner-dot"></div>
            <div className="spinner-dot"></div>
            <div className="spinner-dot"></div>
          </div>
          <p>Loading deep dive analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="deepdive-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchDeepDiveData} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="deepdive-container">
      <div className="deepdive-white-container">
        <div className="deepdive-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="deepdive-logo" />
          </div>
          <h1>{summaryData?.storeName?.toUpperCase() || `STORE ${userData.storeNo}`}, {summaryData?.state || 'UNKNOWN'}</h1>
          <h2 className="group-performance-title">ArmorAll Deep Dive</h2>
        </div>

        <div className="deepdive-main-content">
          {/* Category Cards */}
          <div className="summary-cards">
            {DEEP_DIVE_CATEGORIES.map((category, idx) => {
              // Calculate average percentage for this category
              const values = salesData
                .map(row => row[category])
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
                'INTERIOR': 'Interior',
                'WASH & PREP': 'Wash & Prep',
                'WAX & SHINE': 'Wax & Shine',
                'WHEEL & TYRE': 'Wheel & Tyre',
                'GIFT BUCKETS': 'Gift Buckets'
              };

              const productImages = {
                'INTERIOR': '/products/interior.png',
                'WASH & PREP': '/products/washprep.png',
                'WAX & SHINE': '/products/wax.png',
                'WHEEL & TYRE': '/products/wheel.png',
                'GIFT BUCKETS': '/products/buckets.png'
              };

              return (
                <div 
                  className="card category-card" 
                  key={category} 
                  style={{ 
                    animationDelay: `${idx * 0.1}s`,
                    backgroundImage: `url(${productImages[category as keyof typeof productImages]})`,
                    backgroundSize: category === 'WASH & PREP' ? '25%' : category === 'GIFT BUCKETS' ? '25%' : '19.2%',
                    backgroundPosition: 'calc(35% + 120px) center',
                    backgroundRepeat: 'no-repeat',
                    backgroundOpacity: '0.5'
                  } as React.CSSProperties}
                >
                  <div className="card-left-content">
                    <h3 className={`category-title category-${idx + 1}`}>
                      {categoryDisplayNames[category as keyof typeof categoryDisplayNames]}
                    </h3>
                    <div className="category-includes-text">
                      Category includes: Lorem ipsum
                    </div>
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

          {/* Chart at the bottom */}
          <div className="charts-container">
            <div className="chart-card">
              <h3>{summaryData?.storeName || `Store ${userData.storeNo}`} - {summaryData?.state || 'Unknown'}</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="Store"
                    type="category"
                    height={80}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tickFormatter={value => `${(value * 100).toFixed(0)}%`}
                  />
                  <ReferenceLine y={0} stroke="#222" strokeWidth={3} ifOverflow="visible" />
                  <Tooltip formatter={(value) => typeof value === 'string' ? value : formatPercentage(Number(value))} />
                  {DEEP_DIVE_CATEGORIES.map((col, idx) => (
                    <Bar key={col} dataKey={col} fill={COLORS[idx % COLORS.length]}>
                      <LabelList 
                        dataKey={col} 
                        position="top" 
                        formatter={(label: any) => {
                          const numValue = Number(label);
                          return isNaN(numValue) ? '0%' : formatPercentage(numValue);
                        }} 
                      />
                      <LabelList 
                        dataKey={col} 
                        position="insideTop" 
                        offset={20}
                        formatter={() => col}
                        style={{ fontSize: '12px', fill: '#2c3e50', fontWeight: 'bold' }}
                      />
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button onClick={onComplete} className="large-btn">
            NEXT
          </button>
        </div>
      </div>

      <button onClick={onBack} className="small-back-btn">
        Back
      </button>
    </div>
  );
};

export default DeepDive; 