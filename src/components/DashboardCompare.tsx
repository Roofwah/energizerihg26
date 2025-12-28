import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';
import wwlogo from '../ww.png';

interface DashboardCompareProps {
  summaryData: any;
  userData: any;
  onComplete?: () => void;
}

const DashboardCompare: React.FC<DashboardCompareProps> = ({ summaryData, userData, onComplete }) => {
  const salesData = [
    { name: 'MAX AAA 16PK', sales: parseFloat(summaryData?.['MAX AAA 16PK']) || 0 },
    { name: 'MAX AA 16PK', sales: parseFloat(summaryData?.['MAX AA 16PK']) || 0 },
  ];

  const donutData = [
    { name: 'MAX AAA 16PK', value: parseFloat(summaryData?.['MAX AAA 16PK']) || 100, color: '#8884d8' },
    { name: 'MAX AA 16PK', value: parseFloat(summaryData?.['MAX AA 16PK']) || 150, color: '#82ca9d' },
  ];

  const aaaValue = donutData[0].value;
  const aaValue = donutData[1].value;
  const ratio = aaValue > 0 ? (aaaValue / aaValue).toFixed(2) : '0.00';

  return (
    <div className="dashboard-container">
      <div className="dashboard-white-container">
        <div className="dashboard-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="dashboard-logo" />
          </div>
          <h1>Dashboard Compare</h1>
          <p>4 weeks (Focus period 04/12/2024 - 31/12/2024)</p>
        </div>

        <div className="dashboard-main-content">
          <div className="dashboard-cards-column">
            <div className="summary-cards">
              {/* Donut Chart Card */}
              <div className="donut-chart-card" style={{ 
                background: 'white',
                padding: '20px',
                marginBottom: '20px',
                borderRadius: '15px',
                border: '1px solid #e0e0e0'
              }}>
                <h2 style={{ color: 'black', fontSize: '1.8rem', fontWeight: '700', textAlign: 'center', marginBottom: '20px' }}>Product Ratio Comparison</h2>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ position: 'relative', marginBottom: '30px' }}>
                    <ResponsiveContainer width={300} height={300}>
                      <PieChart>
                        <Pie
                          data={donutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                          startAngle={90}
                          endAngle={450}
                          label={({ value }) => value ? value.toLocaleString() : ''}
                          labelLine={false}
                        >
                          {donutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                      pointerEvents: 'none'
                    }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#333' }}>{ratio}</div>
                      <div style={{ fontSize: '0.8rem', color: '#666' }}>Ratio</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.4rem', color: '#333', fontWeight: '600', lineHeight: '1.4' }}>
                      {summaryData?.storeName || `Store ${userData.storeNo}`} sold {ratio} {aaaValue < aaValue ? 'MAX AAA 16PK' : 'MAX AA 16PK'} for every {aaaValue > aaValue ? 'MAX AAA 16PK' : 'MAX AA 16PK'}
                    </div>
                  </div>
                </div>
              </div>

              {/* AAA Units Card */}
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
                      {summaryData?.['MAX AAA 16PK']?.toLocaleString() || '0'}
                    </div>
                    <div className="main-value-label">
                      Units
                    </div>
                  </div>
                </div>
              </div>

              {/* AA Units Card */}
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
                      {summaryData?.['MAX AA 16PK']?.toLocaleString() || '0'}
                    </div>
                    <div className="main-value-label">
                      Units
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-actions">
              <button className="large-btn" onClick={onComplete}>
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCompare;