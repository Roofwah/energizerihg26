import React, { useState, useEffect } from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  const [backendConnected, setBackendConnected] = useState(false);
  const [frontendConnected, setFrontendConnected] = useState(false);
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!(window as any).require);
    const checkBackend = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/states', { method: 'GET' });
        setBackendConnected(response.ok);
      } catch {
        setBackendConnected(false);
      }
    };
    const checkFrontend = async () => {
      try {
        const response = await fetch('http://localhost:3000', { method: 'GET' });
        setFrontendConnected(response.ok);
      } catch {
        setFrontendConnected(false);
      }
    };
    checkBackend();
    checkFrontend();
    const interval = setInterval(() => {
      checkBackend();
      checkFrontend();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="footer">
      <div className="footer-content">
        <span>Built by FLOW</span>
        <span className="separator">|</span>
        <span>Powered by dble.co</span>
        <span className="separator">|</span>
        <div className="status-circles">
          <div className={`status-circle ${backendConnected ? 'connected' : 'disconnected'}`} title={backendConnected ? 'Backend Connected' : 'Backend Disconnected'} />
          <div className={`status-circle ${frontendConnected ? 'connected' : 'disconnected'}`} title={frontendConnected ? 'Frontend Connected' : 'Frontend Disconnected'} />
          <div className={`status-circle ${isElectron ? 'connected' : 'disconnected'}`} title={isElectron ? 'Electron Environment' : 'Browser Environment'} />
        </div>
      </div>
    </footer>
  );
};

export default Footer;