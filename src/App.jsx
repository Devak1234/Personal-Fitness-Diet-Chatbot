import { useState, useEffect } from 'react';
import ProfileForm from './profile/ProfileForm';
import ChatWindow from './chat/ChatWindow';
import PlanSummary from './chat/PlanSummary';
import ProgressTracker from './progress/ProgressTracker';
import Gamification from './progress/Gamification';
import DailyChecklist from './checklist/DailyChecklist';
import PlansPage from './components/PlansPage';
import NutritionPage from './components/NutritionPage';
import WorkoutLibraryPage from './components/workout/WorkoutLibraryPage';
import WeeklyPlanPage from './plans/WeeklyPlanPage';
import FoodDetail from './components/food/FoodDetail';
import ExerciseDetail from './components/workout/ExerciseDetail';
import ActivePlanBanner from './components/ActivePlanBanner';
import NotificationSettings from './components/NotificationSettings';
import FavoritesPanel from './components/FavoritesPanel';
import ThemeToggle from './components/ui/ThemeToggle';
import IconButton from './components/ui/IconButton';
import { getFitnessResponse } from './utils/aiClient';
import notificationService from './services/notifications';
import {
  getProfile,
  setProfile,
  getProgressEntries,
  setProgressEntries,
  getSavedPlans,
  setSavedPlans,
  getActiveWeeklyPlan,
  setActiveWeeklyPlan,
  getChecklistForDate,
} from './services/storage';
import './styles/App.css';
import './styles/dark-theme.css';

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
  const [selectedFood, setSelectedFood] = useState(null);
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [selectedWorkoutPlan, setSelectedWorkoutPlan] = useState(null);
  const [activeWeeklyPlan, setActiveWeeklyPlan] = useState(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);

  useEffect(() => {
    setProfile(getProfile());
    setProgressEntries(getProgressEntries());
    setSavedPlans(getSavedPlans());
    setActiveWeeklyPlan(getActiveWeeklyPlan());
  }, []);

  useEffect(() => {
    setProfile(profile);
  }, [profile]);

  useEffect(() => {
    setProgressEntries(progressEntries);
  }, [progressEntries]);

  useEffect(() => {
    setSavedPlans(savedPlans);
  }, [savedPlans]);

  useEffect(() => {
    setActiveWeeklyPlan(activeWeeklyPlan);
  }, [activeWeeklyPlan]);

  // Initialize notifications on app load
  useEffect(() => {
    const settings = notificationService.getSettings();
    notificationService.applySettings(settings);
  }, []);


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
      // Prepare context data for AI
      const nutritionContext = {
        selectedFoods: [], // Can be populated from meal planning features
        selectedDietPlan: null, // Can be populated when user selects a diet plan
        currentDietPlan: null // Current active diet plan
      };

      const workoutContext = {
        selectedWorkoutPlan: null, // Can be populated when user selects a workout plan
        selectedExercises: [], // Selected exercises from workout library
        selectedDay: null, // Current workout day
        currentWorkoutPlan: null // Current active workout plan
      };

      const botResponse = await getFitnessResponse(
        [...messages, userMessage],
        profile,
        nutritionContext,
        workoutContext
      );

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
          <div className="chatgpt-layout">
            <div className="chat-main-area">
              <ChatWindow
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                profile={profile}
                activeWeeklyPlan={activeWeeklyPlan}
                onSwitchToProfile={() => setActiveTab('profile')}
              />
            </div>
            <div className={`chat-side-panel ${isSidePanelOpen ? 'open' : 'closed'}`}>
              <div className="side-panel-header">
                <h3>Plan Overview</h3>
                <button
                  className="panel-toggle-btn"
                  onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
                >
                  {isSidePanelOpen ? '◁' : '▷'}
                </button>
              </div>

              <div className="side-panel-content">
                {/* Daily Quick View */}
                <div className="daily-quick-view">
                  <h4>📅 Today's Overview</h4>
                  {activeWeeklyPlan && (
                    <div className="today-workout">
                      <strong>Today's Workout:</strong> {(() => {
                        const today = new Date().getDay(); // 0 = Sunday
                        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                        const dayKey = dayNames[today];
                        const dayData = activeWeeklyPlan.workout.find(d => d.day.toLowerCase() === dayKey);
                        return dayData ? dayData.focus : 'Rest day';
                      })()}
                    </div>
                  )}
                  <div className="today-diet">
                    <strong>Diet Summary:</strong> {activeWeeklyPlan ? 'Check your weekly plan' : 'No active plan'}
                  </div>
                  <div className="checklist-progress">
                    <strong>Checklist Progress:</strong> {(() => {
                      const today = new Date().toISOString().split('T')[0];
                      const checklist = getChecklistForDate(today);
                      const tasks = [checklist.breakfast, checklist.water >= 8, checklist.workout, checklist.sleep];
                      const completed = tasks.filter(Boolean).length;
                      return `${completed}/4 tasks`;
                    })()}
                  </div>
                </div>

                {/* Active Weekly Plan Display */}
                {activeWeeklyPlan && (
                  <div className="active-plan-summary">
                    <h4>📅 Active Weekly Plan</h4>
                    <div className="plan-summary-item">
                      <strong>Goal:</strong> {activeWeeklyPlan.settings.goal}
                    </div>
                    <div className="plan-summary-item">
                      <strong>Workout Days:</strong> {activeWeeklyPlan.settings.daysPerWeek}
                    </div>
                    <div className="plan-summary-item">
                      <strong>Diet Type:</strong> {activeWeeklyPlan.settings.dietType}
                    </div>

                    <div className="workout-preview">
                      <h5>This Week's Workouts:</h5>
                      {activeWeeklyPlan.workout.slice(0, 3).map((day, idx) => (
                        <div key={idx} className="day-preview">
                          <strong>{day.day}:</strong> {day.focus}
                        </div>
                      ))}
                    </div>

                    <div className="diet-preview">
                      <h5>Today's Diet:</h5>
                      <div className="meal-preview">
                        <strong>Breakfast:</strong> {activeWeeklyPlan.diet[0]?.meals.breakfast[0]?.name || 'Not set'}
                      </div>
                      <div className="meal-preview">
                        <strong>Lunch:</strong> {activeWeeklyPlan.diet[0]?.meals.lunch[0]?.name || 'Not set'}
                      </div>
                      <div className="meal-preview">
                        <strong>Dinner:</strong> {activeWeeklyPlan.diet[0]?.meals.dinner[0]?.name || 'Not set'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Legacy plan displays */}
                {selectedPlan && !activeWeeklyPlan && (
                  <div className="selected-plan">
                    <h4>Following: {selectedPlan.name}</h4>
                    {selectedPlan.details.breakfast ? (
                      <div>
                        <h5>Diet Plan</h5>
                        <p><strong>Breakfast:</strong> {selectedPlan.details.breakfast}</p>
                        <p><strong>Lunch:</strong> {selectedPlan.details.lunch}</p>
                        <p><strong>Dinner:</strong> {selectedPlan.details.dinner}</p>
                      </div>
                    ) : (
                      <div>
                        <h5>Workout Plan</h5>
                        <p><strong>Monday:</strong> {selectedPlan.details.monday}</p>
                        <p><strong>Wednesday:</strong> {selectedPlan.details.wednesday}</p>
                        <p><strong>Friday:</strong> {selectedPlan.details.friday}</p>
                      </div>
                    )}
                  </div>
                )}

                {selectedWorkoutPlan && !activeWeeklyPlan && (
                  <div className="selected-workout-plan">
                    <h4>Workout Plan: {selectedWorkoutPlan.goal.replace('_', ' ')} ({selectedWorkoutPlan.daysPerWeek} days)</h4>
                    {Object.entries(selectedWorkoutPlan.days).slice(0, 3).map(([day, data]) => (
                      <div key={day}>
                        <h5>{data.name}</h5>
                        <ul>
                          {data.exercises.slice(0, 2).map(ex => (
                            <li key={ex.id}>{ex.name} - {ex.recommendedSetsReps[selectedWorkoutPlan.goal.replace('_', '')] || ex.recommendedSetsReps.strength}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Stats */}
                <div className="quick-stats">
                  <h4>📊 Quick Stats</h4>
                  <div className="stat-item">
                    <span>Current Weight:</span>
                    <strong>{profile.weight} kg</strong>
                  </div>
                  <div className="stat-item">
                    <span>Goal:</span>
                    <strong>{profile.goal}</strong>
                  </div>
                  <div className="stat-item">
                    <span>Activity Level:</span>
                    <strong>{profile.activityLevel}</strong>
                  </div>
                </div>

                {/* Progress Summary */}
                {progressEntries.length > 0 && (
                  <div className="progress-summary">
                    <h4>📈 Recent Progress</h4>
                    <div className="progress-item">
                      <span>Latest Weight:</span>
                      <strong>{progressEntries[progressEntries.length - 1].weight} kg</strong>
                    </div>
                    <div className="progress-item">
                      <span>Entries Logged:</span>
                      <strong>{progressEntries.length}</strong>
                    </div>
                  </div>
                )}

                {!activeWeeklyPlan && !selectedPlan && !selectedWorkoutPlan && (
                  <div className="no-plan-message">
                    <p>💡 <strong>Tip:</strong> Create a personalized weekly plan in the "My Weekly Plan" tab for the best experience!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'plans':
        return (
          <div className="tab-content">
            <PlansPage onSelectPlan={setSelectedPlan} onSelectWorkoutPlan={setSelectedWorkoutPlan} />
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
      case 'nutrition':
        return (
          <div className="tab-content">
            <NutritionPage
              onSelectFood={setSelectedFood}
              onGeneratePlan={() => handleSendMessage(`Generate a diet plan using these foods: ${selectedFoods.map(f => f.name).join(', ')}`)}
            />
          </div>
        );
      case 'workout':
        return (
          <div className="tab-content">
            <WorkoutLibraryPage onSelectExercise={setSelectedExercise} />
          </div>
        );
      case 'favorites':
        return (
          <div className="tab-content">
            <FavoritesPanel
              onSelectFood={setSelectedFood}
              onSelectExercise={setSelectedExercise}
            />
          </div>
        );
      case 'weekly-plan':
        return (
          <div className="tab-content">
            <WeeklyPlanPage profile={profile} onSetActivePlan={setActiveWeeklyPlan} />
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
        <div className="header-actions">
          <IconButton
            onClick={() => setShowNotificationSettings(true)}
            variant="ghost"
            size="medium"
            title="Notification Settings"
          >
            🔔
          </IconButton>
          <ThemeToggle />
        </div>
      </header>
      <nav className="tab-nav">
        {['chat', 'weekly-plan', 'plans', 'nutrition', 'workout', 'favorites', 'progress', 'profile', 'checklist'].map(tab => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'workout' ? 'Workout Library' :
             tab === 'weekly-plan' ? 'My Weekly Plan' :
             tab === 'favorites' ? '⭐ Favorites' :
             tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>
      <ActivePlanBanner
        activeWeeklyPlan={activeWeeklyPlan}
        onSwitchToWeekly={() => setActiveTab('weekly-plan')}
        profile={profile}
      />
      <div className="app-content">
        {renderTabContent()}
      </div>
      <footer className="app-footer">
        <div className="disclaimer-content">
          <p><strong>⚠️ Medical Disclaimer:</strong> This chatbot provides general fitness and nutrition guidance only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers before starting any new exercise program or diet. Individual results may vary.</p>
          <p><strong>🏋️ Fitness Safety:</strong> Listen to your body and stop any exercise that causes pain. Consult a physician before beginning any exercise program, especially if you have pre-existing medical conditions.</p>
          <p><strong>📊 Progress Tracking:</strong> Weight fluctuations are normal. Focus on long-term trends rather than daily changes. If you experience rapid weight changes, consult a healthcare professional.</p>
        </div>
      </footer>
      {selectedFood && (
        <FoodDetail
          food={selectedFood}
          onAddToMeal={(food) => setSelectedFoods(prev => [...prev, food])}
          onAskAI={(food) => handleSendMessage(`Tell me about ${food.name} and how it fits my diet`)}
          onClose={() => setSelectedFood(null)}
        />
      )}
      {selectedExercise && (
        <ExerciseDetail
          exercise={selectedExercise}
          onAddToPlan={(exercise, day) => {
            // Add exercise to selectedWorkoutPlan
            setSelectedWorkoutPlan(prev => {
              if (!prev) return null;
              const updated = { ...prev };
              if (!updated.days[day]) updated.days[day] = { name: `${day.charAt(0).toUpperCase() + day.slice(1)} Custom`, exercises: [] };
              updated.days[day].exercises.push(exercise);
              return updated;
            });
          }}
          onClose={() => setSelectedExercise(null)}
        />
      )}

      <NotificationSettings
        isOpen={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
      />
    </div>
  );
}

export default App;
