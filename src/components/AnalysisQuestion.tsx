import React, { useState, useRef, useEffect } from 'react';
import Keyboard from 'react-simple-keyboard';
import 'react-simple-keyboard/build/css/index.css';
import './AnalysisQuestion.css';
import wwlogo from '../ww.png';

interface AnalysisQuestionProps {
  userData: { fullName: string; storeNo: string; position?: string };
  performanceData: any;
  onBack: () => void;
  onSubmit: (analysisData: {
    selectedReason: string;
    clarification: string;
  }) => void;
}

interface Product {
  id: string;
  name: string;
  image: string;
}

interface ProductClass {
  name: string;
  products: Product[];
}

const AnalysisQuestion: React.FC<AnalysisQuestionProps> = ({ 
  userData, 
  performanceData, 
  onBack, 
  onSubmit 
}) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [clarification, setClarification] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeInput, setActiveInput] = useState<string | null>(null);
  const [productClass, setProductClass] = useState<ProductClass | null>(null);
  const [loading, setLoading] = useState(true);
  const keyboardRef = useRef<any>(null);
  const keyboardContainerRef = useRef<HTMLDivElement>(null);

  // Calculate the lowest performing product
  const getLowestPerformingProduct = () => {
    if (!performanceData || !performanceData.salesData || performanceData.salesData.length === 0) {
      return { name: 'interior', displayName: 'Interior', percentage: '0%', storeValue: '0%' };
    }

    const salesData = performanceData.salesData;
    const metricColumns = performanceData.metricColumns || ['INTERIOR', 'WASH & PREP', 'WAX & SHINE', 'WHEEL & TYRE', 'Ultra Shield', 'Ceramics'];
    
    // Calculate average percentages for each service
    const averages = metricColumns.map((col: string) => {
      const values = salesData
        .map((row: any) => row[col])
        .filter((val: any) => val && val !== '')
        .map((val: any) => {
          if (typeof val === 'string') {
            if (val.includes('%')) {
              return parseFloat(val.replace('%', '')) / 100;
            }
            return parseFloat(val);
          }
          return parseFloat(val);
        })
        .filter((val: number) => !isNaN(val));
      
      const avgPercentage = values.length > 0 
        ? values.reduce((sum: number, val: number) => sum + val, 0) / values.length 
        : 0;

      // Get the specific store value for this product class
      const storeData = salesData.find((row: any) => 
        row.Number === userData.storeNo
      );
      
      let storeValue = '0%';
      if (storeData && storeData[col] !== undefined && storeData[col] !== null && storeData[col] !== '') {
        const val = storeData[col];
        if (typeof val === 'string') {
          if (val.includes('%')) {
            storeValue = val;
          } else {
            const numVal = parseFloat(val);
            if (!isNaN(numVal)) {
              storeValue = `${(numVal * 100).toFixed(1)}%`;
            }
          }
        } else {
          const numVal = parseFloat(val);
          if (!isNaN(numVal)) {
            storeValue = `${(numVal * 100).toFixed(1)}%`;
          }
        }
      }

      return {
        name: col === 'INTERIOR' ? 'interior' : 
              col === 'WASH & PREP' ? 'wash & prep' : 
              col === 'WAX & SHINE' ? 'wax & shine' : 
              col === 'WHEEL & TYRE' ? 'wheel & tyre' : 
              col === 'Ultra Shield' ? 'ultra shield' : 
              col === 'Ceramics' ? 'ceramics' : col.toLowerCase(),
        displayName: col === 'INTERIOR' ? 'Interior' : 
              col === 'WASH & PREP' ? 'Wash & Prep' : 
              col === 'WAX & SHINE' ? 'Wax & Shine' : 
              col === 'WHEEL & TYRE' ? 'Wheel & Tyre' : 
              col === 'Ultra Shield' ? 'Ultra Shield' : 
              col === 'Ceramics' ? 'Ceramics' : col,
        percentage: avgPercentage,
        storeValue: storeValue,
        originalName: col
      };
    });

    // Find the lowest performing product
    const lowest = averages.reduce((min: any, current: any) => 
      current.percentage < min.percentage ? current : min
    );

    return {
      name: lowest.name,
      displayName: lowest.displayName,
      percentage: `${(lowest.percentage * 100).toFixed(2)}%`,
      storeValue: lowest.storeValue
    };
  };

  const lowestProduct = getLowestPerformingProduct();

  // Find the lowest performing product ID from within the identified product class
  const getLowestPerformingProductId = () => {
    if (!performanceData || !performanceData.salesData || performanceData.salesData.length === 0) {
      return null;
    }

    const salesData = performanceData.salesData;
    const storeData = salesData.find((row: any) => 
      row.Number === userData.storeNo
    );

    if (!storeData) return null;

    // Define product ID mappings for each category
    const productIdMappings = {
      'interior': ['int-001', 'int-002', 'int-003', 'int-004', 'int-005'],
      'wash & prep': ['wash-001', 'wash-002', 'wash-003', 'wash-004', 'wash-005'],
      'wax & shine': ['wax-001', 'wax-002', 'wax-003', 'wax-004', 'wax-005'],
      'wheel & tyre': ['wheel-001', 'wheel-002', 'wheel-003', 'wheel-004']
    };

    const categoryIds = productIdMappings[lowestProduct.name as keyof typeof productIdMappings];
    if (!categoryIds) return null;

    // Find the lowest performing product ID in this category
    let lowestProductId = null;
    let lowestValue = Infinity;

    categoryIds.forEach(productId => {
      const value = storeData[productId];
      if (value !== undefined && value !== null && value !== '') {
        const numValue = typeof value === 'string' ? parseFloat(value) : parseFloat(value);
        if (!isNaN(numValue) && numValue < lowestValue) {
          lowestValue = numValue;
          lowestProductId = productId;
        }
      }
    });

    return lowestProductId;
  };

  const lowestProductId = getLowestPerformingProductId();
  console.log('Lowest performing product ID:', lowestProductId);
  console.log('Lowest performing product:', lowestProduct);

  // Load product class data and find the specific product
  useEffect(() => {
    const loadProductClass = async () => {
      try {
        setLoading(true);
        const response = await fetch('/product-mapping.json');
        const data = await response.json();
        const productClassName = lowestProduct.name;
        console.log('Looking for product class:', productClassName);
        
        const productClassData = data[productClassName] || data['default'];
        console.log('Product class data found:', productClassData);
        
        // Find the specific product by ID
        if (productClassData && productClassData.products && lowestProductId) {
          console.log('Looking for product ID:', lowestProductId);
          console.log('Available products:', productClassData.products.map((p: Product) => p.id));
          const specificProduct = productClassData.products.find((p: Product) => p.id === lowestProductId);
          console.log('Found specific product:', specificProduct);
          if (specificProduct) {
            setProductClass({
              name: productClassData.name,
              products: [specificProduct] // Only show the specific product
            });
          } else {
            console.log('Specific product not found, showing all products');
            setProductClass(productClassData);
          }
        } else {
          console.log('No product class data or lowest product ID, showing all products');
          setProductClass(productClassData);
        }
      } catch (error) {
        console.error('Error loading product class:', error);
        // Fallback data
        setProductClass({
          name: lowestProduct.name,
          products: [
            {
              id: '1',
              name: 'Sample Product 1',
              image: '/product-placeholder.png'
            }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    loadProductClass();
  }, [lowestProduct.name, lowestProductId]);

  const reasons = [
    { id: 'a', label: 'A - A dirt repelling formula that creates a slick, durable Si02-based ceramic technology barrier that improves water beading' },
    { id: 'b', label: 'B - PH Balanced formula is safe to use on existing wax and ceramic coatings' },
    { id: 'c', label: 'C - Suitable for use with foam cannons or application by hand' },
    { id: 'd', label: 'D - Hydrophobic additive produces extreme water beading making future cleaning easier' },
    { id: 'e', label: 'E - All of the Above' }
  ];

  const handleInputFocus = (inputType: string) => {
    if (inputType === 'clarification') {
      setShowKeyboard(true);
      setActiveInput('clarification');
    }
  };

  const handleInputBlur = (e: React.FocusEvent) => {
    if (showKeyboard) {
      e.preventDefault();
      return;
    }
    
    setTimeout(() => {
      setShowKeyboard(false);
      setActiveInput(null);
    }, 100);
  };

  const onKeyPress = (button: string) => {
    if (activeInput === 'clarification') {
      if (button === '{space}') {
        setClarification(prev => prev + ' ');
      } else if (button === '{clear}') {
        setClarification('');
      } else if (button === '{done}') {
        setShowKeyboard(false);
        setActiveInput(null);
      } else {
        setClarification(prev => prev + button);
      }
    }
  };

  const closeKeyboard = () => {
    setShowKeyboard(false);
    setActiveInput(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      return;
    }
    onSubmit({ selectedReason, clarification });
  };

  const renderKeyboard = () => {
    if (!showKeyboard) return null;

    return (
      <div className="keyboard-overlay">
        <div className="keyboard-container" ref={keyboardContainerRef}>
          <div className="keyboard-header">
            <span>Provide clarification</span>
            <button 
              className="keyboard-close"
              onClick={closeKeyboard}
            >
              ✕
            </button>
          </div>
          <div className="keyboard-input-display">
            {clarification || 'Type your clarification here...'}
          </div>
          <div className="keyboard-wrapper">
            <Keyboard
              keyboardRef={r => (keyboardRef.current = r)}
              layout={{
                default: [
                  'Q W E R T Y U I O P',
                  'A S D F G H J K L',
                  'Z X C V B N M {done}',
                  '{space} {clear}'
                ]
              }}
              display={{
                '{space}': 'SPACE',
                '{clear}': 'CLEAR',
                '{done}': 'DONE'
              }}
              onKeyPress={onKeyPress}
              theme="hg-theme-default hg-layout-default"
              physicalKeyboardHighlight={false}
              physicalKeyboardHighlightTextColor="#000"
              physicalKeyboardHighlightBgColor="#fff"
              preventMouseDownDefault={true}
              preventMouseUpDefault={true}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`analysis-container ${showKeyboard ? 'keyboard-active' : ''}`}>
      <div className="analysis-card">
        <div className="analysis-header">
          <div className="header-logo">
            <img src={wwlogo} alt="Woolworths Logo" className="analysis-logo" />
          </div>
          <h1>STORE {userData.storeNo}</h1>
          <h2>Insight</h2>
        </div>

        <div className="question-section">
          <div className="product-images-container">
            <div className="product-images-grid">
              <div className="product-image-item">
                <img 
                  src="/products/623883.png" 
                  alt="Armor All Ultra Shield Ceramic Car Wash" 
                  className="product-image" 
                  onError={(e) => { e.currentTarget.src = '/product-placeholder.png'; }}
                />
              </div>
            </div>
          </div>
          <h3>
            {userData.fullName},<br />
            What are the benefits of the Armor All Ultra Shield Ceramic Car Wash?
          </h3>
          
          <form onSubmit={handleSubmit} className="analysis-form">
            <div className="reasons-grid">
              {reasons.map((reason) => (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => setSelectedReason(reason.id)}
                  className={`reason-btn ${selectedReason === reason.id ? 'selected' : ''}`}
                  data-option={reason.id}
                >
                  {reason.label}
                </button>
              ))}
            </div>



            {selectedReason === 'e' && (
              <div className="form-navigation">
                <button 
                  type="submit" 
                  className="submit-btn"
                >
                  NEXT
                </button>
              </div>
            )}
          </form>
        </div>
        
        <button onClick={onBack} className="back-btn-bottom">
          Back
        </button>
      </div>
      
      {renderKeyboard()}
    </div>
  );
};

export default AnalysisQuestion; 