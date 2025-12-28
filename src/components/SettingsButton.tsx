import React, { useState } from 'react';
import './SettingsButton.css';
import SettingsModal from './SettingsModal';

const SettingsButton: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSettingsClick = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <button 
        className="settings-gear-button" 
        onClick={handleSettingsClick}
        title="Settings"
      >
        ⚙️
      </button>
      
      <SettingsModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
      />
    </>
  );
};

export default SettingsButton;