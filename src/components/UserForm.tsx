import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Keyboard from 'react-simple-keyboard';
import 'react-simple-keyboard/build/css/index.css';
import './UserForm.css';
import supercheapLogo from '../ww.png';
import aaLogo from '../art/energizer.png';

interface UserFormProps {
  onSubmit: (data: { fullName: string; storeNo: string; position: string }) => void;
  onThankYouComplete?: () => void;
  showThankYou?: boolean;
  userData?: { fullName: string; storeNo: string; position: string };
  printData?: any;
}

const UserForm: React.FC<UserFormProps> = ({ onSubmit, onThankYouComplete, showThankYou: externalShowThankYou, userData: externalUserData, printData }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [fullName, setFullName] = useState('');
  const [storeNo, setStoreNo] = useState('');
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeInput, setActiveInput] = useState<string | null>(null);
  const keyboardRef = useRef<any>(null);
  const keyboardContainerRef = useRef<HTMLDivElement>(null);
  const [storeInfo, setStoreInfo] = useState<{storeName: string} | null>(null);
  const [availableStores, setAvailableStores] = useState<{Number: string, Store: string}[]>([]);
  const [selectedStore, setSelectedStore] = useState<string>('');
  const [showStoreSelection, setShowStoreSelection] = useState(false);

  const totalSteps = 4;

  // Fetch store data when thank you screen is shown
  useEffect(() => {
    if (externalShowThankYou && externalUserData?.storeNo) {
      const fetchStoreData = async () => {
        try {
          const response = await axios.get(`http://localhost:5001/api/store-data/${externalUserData.storeNo}`);
          setStoreInfo({ storeName: response.data.storeName });
        } catch (error) {
          console.error('Error fetching store data:', error);
          setStoreInfo({ storeName: `Store ${externalUserData.storeNo}` });
        }
      };
      fetchStoreData();
    }
  }, [externalShowThankYou, externalUserData?.storeNo]);

  const handleStart = () => {
    setCurrentStep(1);
    setError('');
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
      setError('');
      closeKeyboard();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError('');
      closeKeyboard();
    }
  };

  const validateStoreExists = async (storeNumber: string): Promise<boolean> => {
    try {
      const response = await axios.get(`http://localhost:5001/api/store-data/${storeNumber}`);
      return response.data && response.data.storeName; // Check if store data exists
    } catch (error) {
      return false; // Store not found
    }
  };

  const searchStoresByNumber = async (storeNumber: string) => {
    if (storeNumber.length === 4 && /^\d{4}$/.test(storeNumber)) {
      try {
        const response = await axios.get(`http://localhost:5001/api/sales`);
        const stores = response.data.filter((store: any) => 
          store.Number && store.Number.toString() === storeNumber
        );
        
        if (stores.length > 0) {
          setAvailableStores(stores.map((store: any) => ({
            Number: store.Number,
            Store: store.Store
          })));
          setShowStoreSelection(true);
          return true;
        } else {
          setShowStoreSelection(false);
          setAvailableStores([]);
          return false;
        }
      } catch (error) {
        console.error('Error searching stores:', error);
        setShowStoreSelection(false);
        setAvailableStores([]);
        return false;
      }
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !storeNo.trim() || !position.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (storeNo.length !== 4 || !/^\d{4}$/.test(storeNo)) {
      setError('Store number must be exactly 4 digits');
      return;
    }
    
    // Require store selection if stores are available
    if (showStoreSelection && availableStores.length > 0 && !selectedStore) {
      setError('Please select your store from the list below to continue.');
      return;
    }
    
    // If no stores found for this number, don't allow progression
    if (storeNo.length === 4 && availableStores.length === 0) {
      setError('No stores found with this number. Please try a different store number.');
      return;
    }
    
    setLoading(false);
    onSubmit({ fullName: formatName(fullName.trim()), storeNo: storeNo.trim(), position: position.trim() });
  };

  const handleInputFocus = (inputType: string) => {
    if (inputType === 'fullName' || inputType === 'storeNo') {
      setShowKeyboard(true);
      setActiveInput(inputType);
    }
  };

  const handleInputBlur = (e: React.FocusEvent) => {
    if (showKeyboard) {
      e.preventDefault();
      return;
    }
    
    // Format the name when user leaves the input field
    if (activeInput === 'fullName' && fullName.trim()) {
      setFullName(formatName(fullName.trim()));
    }
    
    setTimeout(() => {
      setShowKeyboard(false);
      setActiveInput(null);
    }, 100);
  };

  const formatName = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const onKeyPress = (button: string) => {
    if (activeInput === 'fullName') {
      if (button === '{space}') {
        setFullName(prev => prev + ' ');
      } else if (button === '{clear}') {
        setFullName('');
      } else if (button === '{done}') {
        setFullName(prev => formatName(prev));
        setShowKeyboard(false);
        setActiveInput(null);
      } else {
        // Auto-capitalize the first letter of each word as user types
        setFullName(prev => {
          const newText = prev + button;
          return formatName(newText);
        });
      }
    } else if (activeInput === 'storeNo') {
      if (button === '{clear}') {
        setStoreNo('');
        setShowStoreSelection(false);
        setAvailableStores([]);
        setSelectedStore('');
      } else if (button === '{done}') {
        setShowKeyboard(false);
        setActiveInput(null);
        // Search for stores when Done is pressed
        if (storeNo.length === 4 && /^\d{4}$/.test(storeNo)) {
          searchStoresByNumber(storeNo);
        }
      } else if (/^\d$/.test(button) && storeNo.length < 4) {
        const newStoreNo = storeNo + button;
        setStoreNo(newStoreNo);
        // Clear store selection when typing
        setShowStoreSelection(false);
        setAvailableStores([]);
        setSelectedStore('');
        
        // Search for stores when 4 digits are complete
        if (newStoreNo.length === 4) {
          setTimeout(() => {
            searchStoresByNumber(newStoreNo);
          }, 100);
        }
      }
    }
  };

  const closeKeyboard = () => {
    setShowKeyboard(false);
    setActiveInput(null);
  };

  const handleStoreSelection = (storeName: string) => {
    setSelectedStore(storeName);
    setShowStoreSelection(false);
    // Auto-advance to next step after selection
    setTimeout(() => handleNext(), 500);
  };

  const renderKeyboard = () => {
    if (!showKeyboard) return null;

    const isNumericKeyboard = activeInput === 'storeNo';
    const keyboardTitle = isNumericKeyboard ? 'Enter your 4-digit store number' : 'Enter your full name';
    const inputDisplay = isNumericKeyboard ? (storeNo || 'Enter store number...') : 
                         (fullName || 'Type your full name here...');

    return (
      <div className="keyboard-overlay">
        <div className="keyboard-container" ref={keyboardContainerRef}>
          <div className="keyboard-header">
            <span>{keyboardTitle}</span>
            <button 
              className="keyboard-close"
              onClick={closeKeyboard}
            >
              ✕
            </button>
          </div>
          <div className="keyboard-input-display">
            {inputDisplay}
          </div>
          <div className="keyboard-wrapper">
            <Keyboard
              keyboardRef={r => (keyboardRef.current = r)}
              layout={{
                default: isNumericKeyboard ? [
                  '1 2 3',
                  '4 5 6',
                  '7 8 9',
                  '0 {clear} {done}'
                ] : [
                  'q w e r t y u i o p',
                  'a s d f g h j k l',
                  'z x c v b n m',
                  '{space} {clear} {done}'
                ]
              }}
              display={{
                '{clear}': 'CLEAR',
                '{done}': 'DONE',
                '{space}': 'SPACE'
              }}
              onKeyPress={onKeyPress}
              physicalKeyboardHighlight={true}
              physicalKeyboardHighlightBgColor="#fff"
              preventMouseDownDefault={true}
              preventMouseUpDefault={true}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="step-content home-screen">
            <div className="home-content">
              <div className="logo-container">
                <img src={supercheapLogo} alt="Supercheap Auto Logo" className="logo rounded-logo" />
                <h2 className="year-text">2025</h2>
              </div>
              <div className="logo-container" style={{ marginTop: '30px' }}>
                <img src={aaLogo} alt="Energizer Logo" className="logo home-armorall-logo" />
              </div>
              <h1 className="home-title">Energizer WW Dashboard</h1>
              <p>Let's get you set up in a few steps</p>
              <button 
                onClick={handleStart}
                className="start-btn"
              >
                Start
              </button>
            </div>
          </div>
        );
      
      case 1:
        return (
          <div className="step-content">
            <button onClick={() => setCurrentStep(0)} className="back-btn-step">
              ← Back
            </button>
            <div className="logo-container">
              <img src={aaLogo} alt="Energizer Logo" className="logo" />
            </div>
            <p className="typing-text">Step 1.</p>
            <h3>Your Full Name</h3>
            <div className="form-group">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onFocus={() => handleInputFocus('fullName')}
                onBlur={showKeyboard ? undefined : handleInputBlur}
                placeholder="Enter your full name"
                className="form-input"
                readOnly={showKeyboard}
                autoComplete="off"
              />
              <div className="input-hint">Tap to open keyboard</div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="step-content">
            <button onClick={handlePrevious} className="back-btn-step">
              ← Back
            </button>
            <div className="logo-container">
              <img src={aaLogo} alt="Energizer Logo" className="logo" />
            </div>
            <p className="typing-text">Step 2.</p>
            <h3>Your 4-Digit Store Number</h3>
            <div className="form-group">
              <input
                type="text"
                value={storeNo}
                onChange={async (e) => {
                  const value = e.target.value;
                  setStoreNo(value);
                  // Clear store selection when typing
                  setShowStoreSelection(false);
                  setAvailableStores([]);
                  setSelectedStore('');
                  setError(''); // Clear any previous errors
                  
                  // Search for stores when 4 digits are entered
                  if (value.length === 4 && /^\d{4}$/.test(value)) {
                    await searchStoresByNumber(value);
                  }
                }}
                onFocus={() => handleInputFocus('storeNo')}
                onBlur={showKeyboard ? undefined : handleInputBlur}
                placeholder="Enter 4-digit store number"
                className="form-input"
                readOnly={showKeyboard || loading}
                disabled={loading}
                autoComplete="off"
                maxLength={4}
              />
              <div className="input-hint">Tap to open numeric keypad</div>
            </div>
            {loading && <div className="loading-message">Checking store...</div>}
            
            {/* Store Selection UI */}
            {showStoreSelection && availableStores.length > 0 && (
              <div className="store-selection-container">
                <h4>Select your store:</h4>
                <div className="store-grid">
                  {availableStores.map((store, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleStoreSelection(store.Store)}
                      className={`store-btn ${selectedStore === store.Store ? 'selected' : ''}`}
                    >
                      {store.Store}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* No stores found message */}
            {storeNo.length === 4 && /^\d{4}$/.test(storeNo) && !showStoreSelection && availableStores.length === 0 && (
              <div className="store-selection-container" style={{ borderColor: '#dc3545', backgroundColor: '#f8d7da' }}>
                <h4 style={{ color: '#dc3545' }}>No stores found</h4>
                <p style={{ textAlign: 'center', color: '#721c24', marginBottom: '0', fontSize: '0.9rem' }}>
                  No stores found with number {storeNo}. Please try a different store number.
                </p>
              </div>
            )}
          </div>
        );
      
      case 3:
        return (
          <div className="step-content">
            <button onClick={handlePrevious} className="back-btn-step">
              ← Back
            </button>
            <div className="logo-container">
              <img src={supercheapLogo} alt="Woolworths Logo" className="logo" />
            </div>
            <h2>What is your position?</h2>
            <p>Please select your role to continue.</p>
            <div className="position-grid">
              <div className="position-column">
                <button
                  type="button"
                  onClick={() => setPosition('Store Manager')}
                  className={`position-btn ${position === 'Store Manager' ? 'selected' : ''}`}
                >
                  Store Manager
                </button>
                <button
                  type="button"
                  onClick={() => setPosition('Asst Store Manager')}
                  className={`position-btn ${position === 'Asst Store Manager' ? 'selected' : ''}`}
                >
                  Asst Store Manager
                </button>
                <button
                  type="button"
                  onClick={() => setPosition('Team Member')}
                  className={`position-btn ${position === 'Team Member' ? 'selected' : ''}`}
                >
                  Team Member
                </button>
              </div>
              <div className="position-column">
                <button
                  type="button"
                  onClick={() => setPosition('Head Office')}
                  className={`position-btn ${position === 'Head Office' ? 'selected' : ''}`}
                >
                  Head Office
                </button>
                <button
                  type="button"
                  onClick={() => setPosition('Store Support')}
                  className={`position-btn ${position === 'Store Support' ? 'selected' : ''}`}
                >
                  Store Support
                </button>
                <button
                  type="button"
                  onClick={() => setPosition('Other')}
                  className={`position-btn ${position === 'Other' ? 'selected' : ''}`}
                >
                  Other
                </button>
              </div>
            </div>
            <div className="form-navigation step-1-nav">
              <button 
                type="button" 
                onClick={() => handleSubmit(new Event('submit') as any)}
                className="nav-btn next-btn red-btn"
                disabled={!position}
                style={{ 
                  backgroundColor: position ? '#dc2626' : '#ccc',
                  borderColor: position ? '#dc2626' : '#ccc'
                }}
              >
                Next →
              </button>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const renderThankYouStep = () => {
    if (!externalShowThankYou) return null;
    
    const displayFullName = externalUserData?.fullName || 'there';
    const displayStoreNo = externalUserData?.storeNo || '';

    return (
      <div className="thank-you-screen">
        <div className="logo-container">
          <img src={aaLogo} alt="Energizer Logo" className="logo" />
        </div>
        <div className="thank-you-content">
          <h1 className="thank-you-title">Thank you {displayFullName}!</h1>
          <h2 className="thank-you-subtitle">{storeInfo?.storeName || `Store ${displayStoreNo}`}</h2>
          <p className="thank-you-message">
            Please see printed coupon below.
          </p>
          <p className="thank-you-closing">Don't forget to spin the prize wheel and enjoy the stand.</p>
          <button 
            onClick={async () => {
              // Trigger print when Complete is clicked
              if ((window as any).require && printData) {
                try {
                  const { ipcRenderer } = (window as any).require('electron');
                  const result = await ipcRenderer.invoke('print-coupon', printData);
                  if (result.success) {
                    console.log('Coupon printed successfully from Complete button');
                  } else {
                    console.error('Print failed:', result.error);
                  }
                } catch (error) {
                  console.error('Error printing from Complete button:', error);
                }
              } else {
                console.log('No print data available or not in Electron');
              }
              
              // After print (or if no print), complete the process
              if (onThankYouComplete) {
                onThankYouComplete();
              }
            }}
            className="thank-you-btn"
            style={{ 
              background: 'linear-gradient(135deg, #dc2626, #ef4444, #f87171)',
              boxShadow: '0 4px 15px rgba(220, 38, 38, 0.4)'
            }}
          >
            Complete
          </button>
        </div>
      </div>
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return true;
      case 1:
        return fullName.trim().length > 0;
      case 2:
        // For step 2, only allow progression if:
        // 1. Store number is 4 digits AND
        // 2. Either no stores found (will show error) OR stores found and one is selected
        return storeNo.length === 4 && /^\d{4}$/.test(storeNo) && 
               (!showStoreSelection || (availableStores.length > 0 && selectedStore.length > 0));
      case 3:
        return position.trim().length > 0;
      default:
        return false;
    }
  };

  return (
    <div className="user-form-container">
      <div className="image-background">
        <div className="animated-bg"></div>
      </div>
      {externalShowThankYou ? (
        <div className="form-card">
          {renderThankYouStep()}
        </div>
      ) : (
        <div className="form-card">
          <form onSubmit={handleSubmit} className="user-form">
            {renderStepContent()}
            
            {error && <div className="error-message">{error}</div>}
            
            {currentStep > 0 && currentStep < 3 && (
              <div className="form-navigation step-1-nav">
                <button 
                  type="button" 
                  onClick={handleNext}
                  className="nav-btn next-btn"
                  disabled={!canProceed() || loading}
                >
                  Next →
                </button>
              </div>
            )}
          </form>
        </div>
      )}
      
      {renderKeyboard()}
    </div>
  );
};

export default UserForm;