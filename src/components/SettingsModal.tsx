import React, { useState, useEffect } from 'react';
import './SettingsModal.css';

interface ServerStatus {
  name: string;
  url: string;
  running: boolean;
}

interface EnvironmentStatus {
  name: string;
  running: boolean;
  type: 'electron' | 'browser';
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [showStopConfirmation, setShowStopConfirmation] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerStatus[]>([
    { name: 'Backend Server', url: 'http://localhost:5001/api/sales', running: false },
    { name: 'Frontend Server', url: 'http://localhost:3000', running: false }
  ]);

  const [environmentStatus, setEnvironmentStatus] = useState<EnvironmentStatus>({
    name: 'Application Environment',
    running: false,
    type: 'browser'
  });

  useEffect(() => {
    if (isOpen) {
      checkServerStatus();
      checkEnvironmentStatus();
      const interval = setInterval(() => {
        checkServerStatus();
        checkEnvironmentStatus();
      }, 2000);
      
      // Add keyboard event listener for Escape key
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        clearInterval(interval);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  const checkServerStatus = async () => {
    const updatedStatus = await Promise.all(
      serverStatus.map(async (server) => {
        try {
          // For backend server, use a simple ping approach
          if (server.name === 'Backend Server') {
            const response = await fetch(server.url, { 
              method: 'GET',
              mode: 'cors',
              cache: 'no-cache',
              headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
              }
            });
            return { ...server, running: response.ok };
          } else {
            // For frontend server, just check if it responds
            const response = await fetch(server.url, { 
              method: 'GET',
              mode: 'cors',
              cache: 'no-cache'
            });
            return { ...server, running: response.ok };
          }
        } catch (error) {
          console.log(`Server check failed for ${server.name}:`, error);
          return { ...server, running: false };
        }
      })
    );
    setServerStatus(updatedStatus);
  };

  const checkEnvironmentStatus = () => {
    // More robust Electron detection
    const isElectron = (
      window.require !== undefined || 
      (window as any).process?.type === 'renderer' ||
      navigator.userAgent.toLowerCase().indexOf('electron') > -1
    );
    
    console.log('Environment check:', {
      windowRequire: window.require !== undefined,
      processType: (window as any).process?.type,
      userAgent: navigator.userAgent,
      isElectron: isElectron
    });
    
    setEnvironmentStatus({
      name: 'Application Environment',
      running: true,
      type: isElectron ? 'electron' : 'browser'
    });
  };

  const handleExit = () => {
    // Close the modal
    onClose();
  };

  const handleStopKiosk = async () => {
    setShowStopConfirmation(true);
  };

  const confirmStopKiosk = async () => {
    setShowStopConfirmation(false);
    
    try {
      // Check if we're in Electron
      if (environmentStatus.type === 'electron' && (window as any).require) {
        const { ipcRenderer } = (window as any).require('electron');
        const result = await ipcRenderer.invoke('stop-kiosk');
        console.log('Stop kiosk result:', result);
      } else {
        // For browser, just close the window/tab
        window.close();
      }
    } catch (error) {
      console.error('Error stopping kiosk:', error);
      // Fallback: try to close the window
      window.close();
    }
  };

  const cancelStopKiosk = () => {
    setShowStopConfirmation(false);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <div className="modal-header">
          <h2>Settings</h2>
        </div>

        <div className="modal-section">
          <h3>Server Status</h3>
          {serverStatus.map((server, index) => (
            <div key={index} className="server-status">
              <span className="server-name">{server.name}</span>
              <div className="server-status-indicator">
                {server.running ? (
                  <>
                    <span className="status-tick">✓</span>
                    <span className="status-text running">Running</span>
                  </>
                ) : (
                  <>
                    <span className="status-cross">✗</span>
                    <span className="status-text stopped">Stopped</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="modal-section">
          <h3>Environment Status</h3>
          <div className="server-status">
            <span className="server-name">{environmentStatus.name}</span>
            <div className="server-status-indicator">
              <span className="status-tick">✓</span>
              <span className="status-text running">
                {environmentStatus.type === 'electron' ? 'Electron App' : 'Browser'}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="modal-btn primary" onClick={handleExit}>
            Close Settings
          </button>
          <button className="modal-btn danger" onClick={handleStopKiosk}>
            Stop Kiosk
          </button>
        </div>
        
        {/* Stop Confirmation Dialog */}
        {showStopConfirmation && (
          <div className="confirmation-overlay">
            <div className="confirmation-dialog">
              <h3>Confirm Stop Kiosk</h3>
              <p>Are you sure you want to stop the kiosk?</p>
              <p>This will close the application completely.</p>
              <div className="confirmation-actions">
                <button className="modal-btn secondary" onClick={cancelStopKiosk}>
                  Cancel
                </button>
                <button className="modal-btn danger" onClick={confirmStopKiosk}>
                  Stop Kiosk
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsModal;