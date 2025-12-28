import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardCompare from './DashboardCompare';
import FinalDashboard from './FinalDashboard';
import Dashboard from './Dashboard';

interface UserData {
  fullName: string;
  storeNo: string;
  position?: string;
}

interface DashboardSequenceProps {
  userData: UserData;
  onComplete?: (printData?: any) => void;
  onOrderValueUpdate?: (orderValue: string, storeName?: string) => void;
}

type PageState = 'dashboard-aaa' | 'dashboard-aa' | 'compare' | 'final';

const DashboardSequence: React.FC<DashboardSequenceProps> = ({ userData, onComplete, onOrderValueUpdate }) => {
  const [currentPage, setCurrentPage] = useState<PageState>('final');
  const [summaryData, setSummaryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/api/store-data/${userData.storeNo}`);
        setSummaryData(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [userData.storeNo]);

  const handleNext = (printData?: any) => {
    console.log('DashboardSequence handleNext called, currentPage:', currentPage);
    switch (currentPage) {
      case 'dashboard-aaa':
        console.log('Transitioning from dashboard-aaa to dashboard-aa');
        setCurrentPage('dashboard-aa');
        break;
      case 'dashboard-aa':
        console.log('Transitioning from dashboard-aa to compare');
        setCurrentPage('compare');
        break;
      case 'compare':
        console.log('Transitioning from compare to final');
        setCurrentPage('final');
        break;
      case 'final':
        console.log('DashboardSequence: Final page, calling onComplete');
        if (onComplete) {
          onComplete(printData);
        }
        break;
      default:
        break;
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#DADBDC'
      }}>
        <div style={{
          fontSize: '1.5rem',
          color: '#333',
          fontWeight: '600'
        }}>
          Loading dashboard data...
        </div>
      </div>
    );
  }

  if (!summaryData) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#DADBDC'
      }}>
        <div style={{
          fontSize: '1.5rem',
          color: '#dc3545',
          fontWeight: '600'
        }}>
          Error loading data. Please try again.
        </div>
      </div>
    );
  }

  switch (currentPage) {
    case 'dashboard-aaa':
      return (
        <Dashboard
          summaryData={summaryData}
          userData={userData}
          showOnlyAAA={true}
          onComplete={handleNext}
        />
      );
    case 'dashboard-aa':
      return (
        <Dashboard
          summaryData={summaryData}
          userData={userData}
          showOnlyAA={true}
          onComplete={handleNext}
        />
      );
    case 'compare':
      console.log('DashboardSequence: Rendering DashboardCompare with:', { summaryData, userData });
      return (
        <DashboardCompare
          summaryData={summaryData}
          userData={userData}
          onComplete={handleNext}
        />
      );
      case 'final':
        console.log('DashboardSequence: Rendering FinalDashboard with:', { summaryData, userData });
        return (
          <FinalDashboard
            summaryData={summaryData}
            userData={userData}
            onComplete={handleNext}
            onOrderValueUpdate={onOrderValueUpdate}
          />
        );
      default:
        return null;
  }
};

export default DashboardSequence;
