import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './LoadingStep.css';
import wwlogo from '../ww.png';

interface LoadingStepProps {
  userData: { fullName: string; storeNo: string };
  onComplete: () => void;
  onBack?: () => void;
}

interface CategoryData {
  name: string;
  value: number;
  color: string;
  title: string;
  logo: string;
  products: string[];
}

const LoadingStep: React.FC<LoadingStepProps> = ({ userData, onComplete, onBack }) => {
  const [currentPhase, setCurrentPhase] = useState<'loading' | 'personalized' | 'dashboard'>('loading');
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentValue, setCurrentValue] = useState(0);
  const [storeInfo, setStoreInfo] = useState<{storeName: string, state: string, sold: string, displayed: string, unpacked: string, maxAA: string, maxAAA: string, number: string} | null>(null);

  // Define categories with their details
  const categories: CategoryData[] = useMemo(() => [
    {
      name: 'ARMOR ALL BASE',
      title: 'Armor All',
      logo: '/products/energizer.png',
      color: '#FF6B35',
      products: ['CARPET & UPHOLSTERY FOAM CLEANER BRUSH 500G', 'CLEANING WIPES 30\'S', 'CREAM CUT & POLISH 250G', 'GLASS CLEANER 500ML', 'MULTI-PURPOSE CLEANER 500ML', 'PROTECTANT 500ML', 'SNOW FOAM CAR WASH 1L', 'SUPER HEAVY DUTY CAR WASH 1.25L', 'ULTRA SHINE WASH & WAX 1.25L'],
      value: 0
    },
    {
      name: 'Ultra Shield',
      title: 'Ultra Shield',
      logo: '/products/ultrashield.png',
      color: '#4ECDC4',
      products: ['CARPET & UPHOLSTERY CLEANER BRUSH 500G', 'CERAMIC CAR WASH 1L', 'CERAMIC MULTI-PURPOSE CLEANER 500ML', 'CERAMIC PROTECTANT 500ML', 'CERAMIC PROTECTANT WIPES 24\'S', 'DETAILER INTERIOR PROTECTANT 500ML', 'CERAMIC POLISH & SEALANT 500ML'],
      value: 0
    },
    {
      name: 'FRAGRANCE',
      title: 'Fragrance',
      logo: '/products/scents.png',
      color: '#45B7D1',
      products: ['A/FRESH MEMBRANE PINK GRAPEFRUIT', 'A/FRESH MEMBRANE VANILLA LAVENDER', 'CORONADO CHERRY 84PK (12 TRAYS OF 7 CANS)', 'SANDAL TROPICAL COLADA 1PK', 'SPINNER NEWPORT NEW CAR 1PK', '3D HANGING BLUEBERRY 1PK', 'GEL CAN TUTTI-FRUITTI 1PK'],
      value: 0
    },
    {
      name: 'BATTERY',
      title: 'Batteries',
      logo: '/products/energizer.png',
      color: '#96CEB4',
      products: ['SINGLE PACK', 'MULTI PACK', 'VALUE PACK'],
      value: 0
    },
    {
      name: 'LIGHTS',
      title: 'Lights',
      logo: '/products/lightslogo.png',
      color: '#FFEAA7',
      products: ['TORCHES', 'HEAD LAMPS', 'WORK LIGHTS'],
      value: 0
    }
  ], []);

  useEffect(() => {
    // Fetch store data and sales data
    const fetchData = async () => {
      try {
        // Fetch store data using store number
        const url = `http://localhost:5001/api/store-data/${userData.storeNo}`;
        console.log('Making API call to:', url);
        const storeResponse = await axios.get(url);
        const storeData = storeResponse.data;
        console.log('API Response status:', storeResponse.status);
        console.log('Store data:', storeData);
        
        // Calculate category values based on energizerww data
        const calculatedData = categories.map(category => {
          console.log(`Processing category: ${category.name}`);
          
          // Map the energizerww data to our categories
          let numericValue = 0;
          switch (category.name) {
            case 'ARMOR ALL BASE':
              // Use sold data for this category
              numericValue = parseFloat(storeData.sold || '0') / 100; // Normalize to 0-1 range
              break;
            case 'Ultra Shield':
              // Use displayed data for this category
              numericValue = parseFloat(storeData.displayed || '0') / 100;
              break;
            case 'FRAGRANCE':
              // Use unpacked data for this category
              numericValue = parseFloat(storeData.unpacked || '0') / 100;
              break;
            case 'BATTERY':
              // Use a combination of sold and displayed
              numericValue = (parseFloat(storeData.sold || '0') + parseFloat(storeData.displayed || '0')) / 200;
              break;
            case 'LIGHTS':
              // Use a combination of displayed and unpacked
              numericValue = (parseFloat(storeData.displayed || '0') + parseFloat(storeData.unpacked || '0')) / 200;
              break;
            default:
              numericValue = Math.random() * 0.4 + 0.3; // Random fallback
          }
          
          if (isNaN(numericValue)) {
            numericValue = 0;
          }
          
          console.log(`Final numeric value for ${category.name}:`, numericValue);
          
          return {
            ...category,
            value: numericValue
          };
        });
        
        console.log('Final calculated data:', calculatedData);
        setCategoryData(calculatedData);
        setStoreInfo({
          storeName: storeData.storeName || `Store ${userData.storeNo}`,
          state: storeData.state || 'Unknown',
          sold: storeData.sold || '0',
          displayed: storeData.displayed || '0',
          unpacked: storeData.unpacked || '0',
          maxAA: storeData['MAX AA 16PK'] || '0',
          maxAAA: storeData['MAX AAA 16PK'] || '0',
          number: storeData.Number || userData.storeNo
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Fallback data with store-specific note
        console.log(`Using fallback data for store: ${userData.storeNo}`);
        const fallbackData = categories.map(category => ({
          ...category,
          value: Math.random() * 0.4 + 0.3 // Random values between 0.3 and 0.7
        }));
        setCategoryData(fallbackData);
        setStoreInfo({
          storeName: `Store ${userData.storeNo}`,
          state: 'Unknown',
          sold: '0',
          displayed: '0',
          unpacked: '0',
          maxAA: '0',
          maxAAA: '0',
          number: userData.storeNo
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [userData.storeNo, categories]);

  useEffect(() => {
    if (!loading) {
      // Phase 1: Show loading for 3 seconds, then show personalized content
      const loadingTimer = setTimeout(() => {
        setCurrentPhase('personalized');
      }, 3000);

      return () => clearTimeout(loadingTimer);
    }
  }, [loading]);

  // No longer needed - removed count up animation effect

  const handleNext = () => {
    switch (currentPhase) {
      case 'personalized':
        onComplete(); // Go to dashboard
        break;
      default:
        onComplete();
        break;
    }
  };

  // No longer needed - removed getCurrentCategory function

  return (
    <div className="loading-container">
      <div className="loading-card">
        {currentPhase === 'loading' && (
          <div className="loading-phase">
            <h1 className="loading-title">Loading sales data for Woolworths {userData.storeNo}</h1>
            <div className="loading-animation">
              <div className="pulse-circle">
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
              </div>
            </div>
          </div>
        )}

        {currentPhase === 'personalized' && (
          <div className="personalized-phase">
            <div className="personalized-content">
              <div className="sca-logo-section">
                <img src={wwlogo} alt="Woolworths Logo" className="sca-logo" />
              </div>
              <div className="energizer-content">
                <h1 className="thank-you-title">Thank you {userData.fullName},</h1>
                <div className="store-info-card">
                  <div className="store-details">
                    <div className="store-name">Woolworths {storeInfo?.storeName?.toUpperCase() || `STORE ${userData.storeNo}`}</div>
                    <div className="store-location">
                      <span className="store-state">{storeInfo?.state || 'UNKNOWN'}</span>
                      <span className="store-number">Store No. {storeInfo?.number || userData.storeNo}</span>
                    </div>
                  </div>
                </div>
                <p className="energizer-text">
                  We are going to review recent sales of Energizer MAX AAA and AA products and make an informed recommendation for 2025.
                </p>
                <div className="button-container">
                  <button className="next-button" onClick={handleNext}>
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingStep; 