import React, { useState } from 'react';
import './App.css';
import UserForm from './components/UserForm';
import LoadingStep from './components/LoadingStep';
import Dashboard from './components/Dashboard';
import DashboardSequence from './components/DashboardSequence';
import Footer from './components/Footer';
import StartOverButton from './components/StartOverButton';
import SettingsButton from './components/SettingsButton';

interface UserData {
  fullName: string;
  storeNo: string;
  position: string;
  orderValue?: string;
  state?: string;
  storeName?: string;
}



type AppStep = 'form' | 'loading' | 'dashboard' | 'dashboard-sequence' | 'thankyou';

function App() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [currentStep, setCurrentStep] = useState<AppStep>('form');
  const [printData, setPrintData] = useState<any>(null);

  const handleFormSubmit = (data: UserData) => {
    setUserData(data);
    setCurrentStep('loading');
    
    // Save initial data to XML file (order value will be added later)
    saveToXML(data);
  };

  const saveToXML = (data: UserData) => {
    const timestamp = new Date().toISOString();
    
    // Try to read existing XML file or create new one
    const existingContent = localStorage.getItem('userDataXML') || `<?xml version="1.0" encoding="UTF-8"?>
<user_data>
</user_data>`;

    // Parse existing XML and add new entry
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(existingContent, 'text/xml');
    const root = xmlDoc.querySelector('user_data');
    
    if (root) {
      const entryElement = xmlDoc.createElement('entry');
      
      const nameElement = xmlDoc.createElement('name');
      nameElement.textContent = data.fullName;
      entryElement.appendChild(nameElement);
      
      const numberElement = xmlDoc.createElement('number');
      numberElement.textContent = data.storeNo; // Store number
      entryElement.appendChild(numberElement);
      
      const storeElement = xmlDoc.createElement('store');
      storeElement.textContent = data.storeName || data.storeNo; // Store name, fallback to store number
      entryElement.appendChild(storeElement);
      
      const roleElement = xmlDoc.createElement('role');
      roleElement.textContent = data.position;
      entryElement.appendChild(roleElement);
      
      const orderValueElement = xmlDoc.createElement('orderValue');
      orderValueElement.textContent = data.orderValue || '0';
      entryElement.appendChild(orderValueElement);
      
      const timestampElement = xmlDoc.createElement('timestamp');
      timestampElement.textContent = timestamp;
      entryElement.appendChild(timestampElement);
      
      root.appendChild(entryElement);
    }

    // Convert back to string
    const serializer = new XMLSerializer();
    const updatedXML = serializer.serializeToString(xmlDoc);
    
    // Save to localStorage for persistence
    localStorage.setItem('userDataXML', updatedXML);
    
    // Silently save to file using Electron's file system
    if (window.require) {
      try {
        const fs = window.require('fs');
        const path = window.require('path');
        
        // Get the root directory (where the app is running)
        const rootDir = process.cwd();
        const filePath = path.join(rootDir, 'user_data.xml');
        
        // Write the XML file silently
        fs.writeFileSync(filePath, updatedXML, 'utf8');
        console.log('User data saved to:', filePath);
      } catch (error) {
        console.error('Error saving XML file:', error);
      }
    }
  };


  const handleLoadingComplete = () => {
    setCurrentStep('dashboard-sequence');
  };

  const handleDashboardComplete = () => {
    setCurrentStep('thankyou');
  };






  const handleThankYouComplete = () => {
    // Reset everything and go back to the form
    setUserData(null);
    setCurrentStep('form');
  };

  const updateOrderValue = (orderValue: string, storeName?: string) => {
    if (userData) {
      const updatedUserData = { ...userData, orderValue, storeName };
      setUserData(updatedUserData);
      
      // Update XML with order value and store name
      updateXMLWithOrderValue(orderValue, storeName);
    }
  };

  const updateXMLWithOrderValue = (orderValue: string, storeName?: string) => {
    const existingContent = localStorage.getItem('userDataXML') || `<?xml version="1.0" encoding="UTF-8"?>
<user_data>
</user_data>`;

    // Parse existing XML and update the last entry with order value
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(existingContent, 'text/xml');
    const entries = xmlDoc.querySelectorAll('entry');
    
    if (entries.length > 0) {
      const lastEntry = entries[entries.length - 1];
      const orderValueElement = lastEntry.querySelector('orderValue');
      
      if (orderValueElement) {
        orderValueElement.textContent = orderValue;
      } else {
        // If orderValue element doesn't exist, create it
        const newOrderValueElement = xmlDoc.createElement('orderValue');
        newOrderValueElement.textContent = orderValue;
        lastEntry.appendChild(newOrderValueElement);
      }

      // Update store name if provided
      if (storeName) {
        const storeElement = lastEntry.querySelector('store');
        if (storeElement) {
          storeElement.textContent = storeName;
        }
      }
    }

    // Convert back to string
    const serializer = new XMLSerializer();
    const updatedXML = serializer.serializeToString(xmlDoc);
    
    // Save to localStorage for persistence
    localStorage.setItem('userDataXML', updatedXML);
    
    // Silently save to file using Electron's file system
    if (window.require) {
      try {
        const fs = window.require('fs');
        const path = window.require('path');
        
        // Get the root directory (where the app is running)
        const rootDir = process.cwd();
        const filePath = path.join(rootDir, 'user_data.xml');
        
        // Write the XML file silently
        fs.writeFileSync(filePath, updatedXML, 'utf8');
        console.log('User data updated with order value:', orderValue);
      } catch (error) {
        console.error('Error updating XML file with order value:', error);
      }
    }
  };

  return (
    <div className="App">
      {currentStep === 'form' && (
        <UserForm onSubmit={handleFormSubmit} />
      )}
      {currentStep === 'loading' && userData && (
        <LoadingStep 
          userData={userData} 
          onComplete={handleLoadingComplete}
          onBack={() => setCurrentStep('form')}
        />
      )}
      {currentStep === 'dashboard-sequence' && userData && (
        <DashboardSequence 
          userData={userData}
          onComplete={(printDataFromDashboard?: any) => {
            console.log('App: DashboardSequence completed, transitioning to thankyou');
            if (printDataFromDashboard) {
              setPrintData(printDataFromDashboard);
            }
            setCurrentStep('thankyou');
          }}
          onOrderValueUpdate={updateOrderValue}
        />
      )}
      {currentStep === 'dashboard' && userData && (
        <Dashboard 
          userData={userData} 
          onComplete={handleDashboardComplete}
        />
      )}

      {currentStep === 'thankyou' && userData && (
        <UserForm 
          onSubmit={handleThankYouComplete} 
          onThankYouComplete={handleThankYouComplete}
          showThankYou={true}
          userData={userData}
          printData={printData}
        />
      )}
      
      {/* Start Over button */}
      {currentStep !== 'form' && currentStep !== 'thankyou' && (
        <StartOverButton onStartOver={handleThankYouComplete} />
      )}
      
      {/* Settings button - always visible */}
      <SettingsButton />
      
      <Footer />
    </div>
  );
}

export default App;
