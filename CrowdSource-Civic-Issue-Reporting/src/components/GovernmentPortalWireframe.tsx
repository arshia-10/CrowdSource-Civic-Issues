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
import { getProfile, getCurrentUser, logout as firebaseLogout } from '../auth';
import { clearAuth, getUserInfo } from '../services/authService';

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
      const profileData = await getProfile();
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
    const checkExistingSession = async () => {
      try {
        // First check if there's a Firebase user logged in
        const firebaseUser = getCurrentUser();
        console.log('Firebase current user:', firebaseUser);
        
        if (firebaseUser) {
          console.log('Firebase user found, loading profile...');
          // Prefer MongoDB user data if available (has mobile, full profile)
          const firebaseProfile = await getProfile();
          const backendUser = getUserInfo();
          const profileData = backendUser ? { ...firebaseProfile, ...backendUser } : firebaseProfile;
          
          const fullName = profileData.fullName || profileData.full_name || 
                          (profileData.first_name && profileData.last_name ? `${profileData.first_name} ${profileData.last_name}` : '') ||
                          profileData.email || 
                          'User';
          
          // Check if user is new (from backend userInfo - reuse backendUser from above)
          const isNewUser = backendUser?.isNewUser === true;
          
          const userObj: User = {
            name: fullName,
            email: profileData.email || '',
            phone: profileData.mobile || profileData.phone || '',
            verified: profileData.verified || false,
            authMethod: 'password'
          };
          
          setUser(userObj);
          localStorage.setItem('fixmycity_user', JSON.stringify(userObj));
          
          // Show appropriate welcome message
          const welcomeMsg = isNewUser 
            ? `Welcome, ${userObj.name}!`
            : `Welcome back, ${userObj.name}!`;
          toast.success(welcomeMsg);
        } else {
          // No Firebase user, check localStorage
          const savedUser = localStorage.getItem('fixmycity_user');
          const accessToken = localStorage.getItem('access_token');
          
          if (savedUser && accessToken) {
            try {
              const parsedUser = JSON.parse(savedUser);
              setUser(parsedUser);
              toast.success(`Welcome back, ${parsedUser.name}!`);
            } catch (error) {
              console.error('Error parsing saved user:', error);
              localStorage.removeItem('fixmycity_user');
            }
          }
        }
      } catch (error) {
        console.error('Error checking session:', error);
        // Clear invalid tokens
        localStorage.removeItem('fixmycity_user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingSession();
  }, []);

  // Listen for profile updates
  useEffect(() => {
    console.log('User state changed:', user);
    if (activeSection === 'profile' && user) {
      const intervalId = setInterval(updateProfileData, 2000);
      return () => clearInterval(intervalId);
    }
  }, [activeSection, user]);

  const handleAuthSuccess = async (userData: any) => {
    try {
      console.log('handleAuthSuccess called with:', userData);
      
      if (!userData) {
        throw new Error('No user data received');
      }

      // Create user object from profile data (supports both Firebase and backend shapes)
      const fullName = userData.fullName || userData.full_name || 
                      (userData.first_name && userData.last_name ? `${userData.first_name} ${userData.last_name}` : '') ||
                      userData.email || 
                      'User';
      
      // Check if user is new from userData
      const isNewUser = userData.isNewUser === true;
      
      const userObj: User = {
        name: fullName,
        email: userData.email || '',
        phone: userData.mobile || userData.phone || '',
        verified: userData.verified || false,
        authMethod: userData.authMethod || 'password'
      };
      
      console.log('Creating user object:', userObj);
      
      // Save to localStorage first
      localStorage.setItem('fixmycity_user', JSON.stringify(userObj));
      console.log('Saved to localStorage:', userObj);
      
      // Update state - this should trigger the component to re-render and show dashboard
      setUser(userObj);
      console.log('User state updated:', userObj);
      
      // Show welcome notification after a slight delay
      setTimeout(() => {
        const welcomeMsg = isNewUser 
          ? `Welcome to Fix My City, ${userObj.name}!`
          : `Welcome back to Fix My City, ${userObj.name}!`;
        toast.success(welcomeMsg, {
          description: userObj.verified 
            ? 'Your account is verified and ready to use.' 
            : 'Redirecting to dashboard...',
        });
      }, 300);
    } catch (error) {
      console.error('Error in handleAuthSuccess:', error);
      toast.error('Error setting up profile. Please try logging in again.');
    }
  };

  const handleLogout = async () => {
    setUser(null);
    clearAuth();
    try {
      await firebaseLogout();
    } catch (e) {
      console.warn('Firebase logout:', e);
    }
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