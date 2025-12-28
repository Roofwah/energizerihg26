import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './DeepDive.css';
import wwlogo from '../ww.png';

interface UserData {
  fullName: string;
  storeNo: string;
  position?: string;
}

interface DeepDiveWashProps {
  userData: UserData;
  performanceData: any;
  onBack: () => void;
  onComplete: () => void;
}

const WASH_PRODUCTS = [
  { 
    id: '668894', 
    name: 'Armor All Ultra Shine Wash & Wax', 
    subtitle: '1.25 Litre',
    itemNo: 'Item No. 668894',
    image: '/products/668894.png' 
  },
  { 
    id: '581905', 
    name: 'Armor All Super Heavy Duty Wash', 
    subtitle: '1.25 Litre',
    itemNo: 'Item No. 581905',
    image: '/products/581905.png' 
  },
  { 
    id: '623785', 
    name: 'Armor All Snow Foam Car Wash', 
    subtitle: '1 Litre',
    itemNo: 'Item No. 623785',
    image: '/products/623785.png' 
  },
  { 
    id: '623883', 
    name: 'Armor All Ultra Shield Ceramic Car Wash', 
    subtitle: '1 Litre',
    itemNo: 'Item No. 623883',
    image: '/products/623883.png' 
  }
];

const DeepDiveWash: React.FC<DeepDiveWashProps> = ({ 
  userData, 
  performanceData, 
  onBack, 
  onComplete 
}) => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWashData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`http://localhost:5001/api/store-data/${userData.storeNo}`);
      setSalesData(response.data);
    } catch (err) {
      console.error('Error fetching wash data:', err);
      setError('Failed to load wash data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userData.storeNo]);

  useEffect(() => {
    fetchWashData();
  }, [fetchWashData]);

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getProductValue = (productId: string) => {
    if (!salesData || salesData.length === 0) return 0;
    
    const storeData = salesData.find(row => 
      row.Number === userData.storeNo
    );
    
    if (!storeData || !storeData[productId]) return 0;
    
    const val = storeData[productId];
    if (typeof val === 'string') {
      if (val.includes('%')) {
        return parseFloat(val.replace('%', '')) / 100;
      }
      return parseFloat(val);
    }
    return parseFloat(val) || 0;
  };

  if (loading) {
    return (
      <div className="deepdive-container">
        <div className="loading-spinner">
          <div className="spinner">
            <div className="spinner-dot"></div>
            <div className="spinner-dot"></div>
            <div className="spinner-dot"></div>
          </div>
          <p>Loading ArmorAll Wash analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="deepdive-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchWashData} className="retry-btn">Retry</button>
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
          <h1>{salesData?.[0]?.Store?.toUpperCase() || `STORE ${userData.storeNo}`}, {salesData?.[0]?.State || 'UNKNOWN'}</h1>
          <h2 className="group-performance-title">ArmorAll Wash Deep Dive</h2>
        </div>

        <div className="deepdive-main-content">
          {/* Product Cards */}
          <div className="summary-cards">
            {WASH_PRODUCTS.map((product, idx) => {
              const productValue = getProductValue(product.id);
              
              return (
                <div 
                  className="card category-card" 
                  key={product.id} 
                  style={{ 
                    animationDelay: `${idx * 0.1}s`,
                    backgroundImage: `url(${product.image})`,
                    backgroundSize: '19.2%',
                    backgroundPosition: 'calc(35% + 120px) center',
                    backgroundRepeat: 'no-repeat',
                    backgroundOpacity: '0.5'
                  } as React.CSSProperties}
                >
                  <div className="card-left-content">
                    <h3 className={`category-title category-${idx + 1}`}>
                      {product.name}
                    </h3>
                    <div className="product-subtitle">
                      {product.subtitle}
                    </div>
                    <div className="product-item-no">
                      {product.itemNo}
                    </div>
                  </div>
                  <div className="card-right-content">
                    <div className={`card-value animated-value ${productValue > 0 ? 'positive' : productValue < 0 ? 'negative' : 'neutral'}`}>
                      <span className="value-number">{formatPercentage(productValue)}</span>
                      <div className="card-indicator">
                        {productValue > 0 && (
                          <div className="arrow-up">↑</div>
                        )}
                        {productValue === 0 && (
                          <div className="arrow-neutral">−</div>
                        )}
                        {productValue < 0 && (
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

export default DeepDiveWash;
