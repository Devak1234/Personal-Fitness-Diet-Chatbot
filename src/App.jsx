import { useState, useEffect } from 'react';
import ProfileForm from './components/ProfileForm';
import ChatWindow from './components/ChatWindow';
import PlanSummary from './components/PlanSummary';
import ProgressTracker from './components/ProgressTracker';
import Gamification from './components/Gamification';
import DailyChecklist from './components/DailyChecklist';
import PlansPage from './components/PlansPage';
import { getFitnessResponse } from './services/aiClient';
import './styles/App.css';

function App() {
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    goal: '',
    activityLevel: '',
    dietType: '',
    allergies: '',
    workSchedule: ''
  });
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progressEntries, setProgressEntries] = useState([]);
  const [activeTab, setActiveTab] = useState('chat');
  const [savedPlans, setSavedPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('fitnessProfile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    const savedEntries = localStorage.getItem('progressEntries');
    if (savedEntries) {
      setProgressEntries(JSON.parse(savedEntries));
    }
    const savedPlans = localStorage.getItem('savedPlans');
    if (savedPlans) {
      setSavedPlans(JSON.parse(savedPlans));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('fitnessProfile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('progressEntries', JSON.stringify(progressEntries));
  }, [progressEntries]);

  useEffect(() => {
    localStorage.setItem('savedPlans', JSON.stringify(savedPlans));
  }, [savedPlans]);

  const handleProfileChange = (newProfile) => {
    setProfile(newProfile);
  };

  const handleSavePlan = (plan) => {
    setSavedPlans(prev => [...prev, { ...plan, id: Date.now() }]);
  };

  const handleSendMessage = async (text) => {
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const botResponse = await getFitnessResponse([...messages, userMessage], profile);
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: botResponse,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat':
        return (
          <div className="chat-layout">
            <div className="chat-main">
              <ChatWindow messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} />
            </div>
            <div className="chat-sidebar">
              {selectedPlan ? (
                <div className="selected-plan">
                  <h3>Following: {selectedPlan.name}</h3>
                  {selectedPlan.details.breakfast ? (
                    <div>
                      <h4>Diet Plan</h4>
                      <p><strong>Breakfast:</strong> {selectedPlan.details.breakfast}</p>
                      <p><strong>Lunch:</strong> {selectedPlan.details.lunch}</p>
                      <p><strong>Dinner:</strong> {selectedPlan.details.dinner}</p>
                    </div>
                  ) : (
                    <div>
                      <h4>Workout Plan</h4>
                      <p><strong>Monday:</strong> {selectedPlan.details.monday}</p>
                      <p><strong>Wednesday:</strong> {selectedPlan.details.wednesday}</p>
                      <p><strong>Friday:</strong> {selectedPlan.details.friday}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p>Select a plan from the Plans tab.</p>
              )}
              <div className="quick-stats">
                <h4>Quick Stats</h4>
                <p>Current Weight: {profile.weight} kg</p>
                <p>Target: {profile.goal}</p>
              </div>
            </div>
          </div>
        );
      case 'plans':
        return (
          <div className="tab-content">
            <PlansPage onSelectPlan={setSelectedPlan} />
          </div>
        );
      case 'progress':
        return (
          <div className="tab-content">
            <ProgressTracker profile={profile} entries={progressEntries} onAddEntry={setProgressEntries} />
            <Gamification entries={progressEntries} />
          </div>
        );
      case 'profile':
        return (
          <div className="tab-content">
            <ProfileForm profile={profile} onProfileChange={handleProfileChange} />
          </div>
        );
      case 'checklist':
        return (
          <div className="tab-content">
            <DailyChecklist />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Personal Fitness & Diet Chatbot</h1>
      </header>
      <nav className="tab-nav">
        {['chat', 'plans', 'progress', 'profile', 'checklist'].map(tab => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>
      <div className="app-content">
        {renderTabContent()}
      </div>
      <footer className="app-footer">
        This chatbot gives general fitness guidance only. Always consult a doctor for medical advice.
      </footer>
    </div>
  );
}

export default App;
