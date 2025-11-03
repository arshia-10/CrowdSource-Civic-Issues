import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './portal/LanguageContext';
import AuthSystem from './portal/AuthSystem';
import Header from './portal/Header';
import BottomNavigation from './portal/BottomNavigation';
import Dashboard from './portal/Dashboard';
import Profile from './portal/Profile';
import Services from './portal/Services';
import Complaints from './portal/Complaints';
import Community from './portal/Community';
import Leaderboard from './portal/Leaderboard';
import Notifications from './portal/Notifications';
import LocalInfo from './portal/LocalInfo';
import { toast } from 'sonner';

interface User {
  name: string;
  email: string;
  phone: string;
  verified: boolean;
  authMethod: string;
}

const GovernmentPortalWireframe = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Function to fetch and update profile data
  const updateProfileData = async () => {
    if (!user) return;
    try {
      const profile = await fetch('http://localhost:8000/api/profile/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        }
      });
      const profileData = await profile.json();
      if (profileData.full_name || profileData.first_name || profileData.last_name) {
        const newName = profileData.full_name || [profileData.first_name, profileData.last_name].filter(Boolean).join(' ');
        if (newName !== user.name) {
          const updatedUser = { ...user, name: newName };
          setUser(updatedUser);
          localStorage.setItem('fixmycity_user', JSON.stringify(updatedUser));
        }
      }
    } catch (error) {
      console.warn('Could not fetch profile data');
    }
  };

  // Check for existing user session on component mount
  useEffect(() => {
    const checkExistingSession = () => {
      const savedUser = localStorage.getItem('fixmycity_user');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          toast.success(`Welcome back, ${parsedUser.name}!`);
          updateProfileData(); // Update profile data when session is restored
        } catch (error) {
          localStorage.removeItem('fixmycity_user');
        }
      }
      setIsLoading(false);
    };

    // Simulate loading time
    setTimeout(checkExistingSession, 1000);
  }, []);

  // Listen for profile updates
  useEffect(() => {
    if (activeSection === 'profile') {
      const intervalId = setInterval(updateProfileData, 2000); // Check every 2 seconds while on profile page
      return () => clearInterval(intervalId);
    }
  }, [activeSection, user]);

  const handleAuthSuccess = async (userData: User) => {
    // Try to get the user's profile to get their full name
    try {
      const profile = await fetch('http://localhost:8000/api/profile/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        }
      });
      const profileData = await profile.json();
      if (profileData.full_name) {
        userData.name = profileData.full_name;
      } else if (profileData.first_name || profileData.last_name) {
        userData.name = [profileData.first_name, profileData.last_name].filter(Boolean).join(' ');
      }
    } catch (error) {
      console.warn('Could not fetch profile data');
    }
    
    setUser(userData);
    localStorage.setItem('fixmycity_user', JSON.stringify(userData));
    
    // Show welcome notification
    setTimeout(() => {
      toast.success(`Welcome to Fix My City, ${userData.name}!`, {
        description: userData.verified 
          ? 'Your account is verified and ready to use.' 
          : 'Please complete your profile verification.',
      });
    }, 500);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fixmycity_user');
    setActiveSection('dashboard');
    toast.success('Logged out successfully');
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'profile': return <Profile />;
      case 'services': return <Services />;
      case 'complaints': return <Complaints />;
      case 'community': return <Community />;
      case 'leaderboard': return <Leaderboard />;
      case 'notifications': return <Notifications />;
      case 'info': return <LocalInfo />;
      default: return <Dashboard activeSection={activeSection} setActiveSection={setActiveSection} />;
    }
  };

  // Show loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/10 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-primary to-primary/80 rounded-2xl flex items-center justify-center mx-auto animate-pulse">
            <div className="h-8 w-8 bg-white rounded-lg"></div>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">Fix My City</h1>
            <p className="text-muted-foreground">Loading your citizen portal...</p>
          </div>
          <div className="flex space-x-1 justify-center">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  // Show authentication screen if not logged in
  if (!user) {
    return (
      <LanguageProvider>
        <AuthSystem onAuthSuccess={handleAuthSuccess} />
      </LanguageProvider>
    );
  }

  // Show main application
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-background">
        <Header user={user} onLogout={handleLogout} />
        
        <main className="p-3 sm:p-4 lg:p-6 max-w-full overflow-x-hidden pb-32">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
        
        {/* Bottom Navigation for all screen sizes */}
        <BottomNavigation 
          activeSection={activeSection} 
          setActiveSection={setActiveSection} 
        />
        
        {/* User Status Indicators */}
        {user && !user.verified && (
          <div className="fixed bottom-20 right-4 bg-amber-500 text-white p-3 rounded-lg shadow-lg text-sm max-w-xs">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span>Account verification pending</span>
            </div>
          </div>
        )}
      </div>
    </LanguageProvider>
  );
};

export default GovernmentPortalWireframe;