import { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import IconButton from '../components/ui/IconButton';
import Confetti from '../components/Confetti';
import { getChecklistForDate, setChecklistForDate, getActiveWeeklyPlan, setActiveWeeklyPlan } from '../services/storage';
import '../styles/DailyChecklist.css';

function DailyChecklist() {
  const today = new Date().toISOString().split('T')[0];
  const [checklist, setChecklist] = useState(getChecklistForDate(today));
  const [showConfetti, setShowConfetti] = useState(false);
  const [streakCount, setStreakCount] = useState(0);

  const calculateCompletion = (list) => {
    const tasks = [
      list.breakfast,
      list.water >= 8,
      list.workout,
      list.sleep,
      list.supplements || false, // optional
      (list.steps || 0) >= 10000 // optional
    ];
    const requiredTasks = tasks.slice(0, 4); // First 4 are required
    const completedRequired = requiredTasks.filter(Boolean).length;
    return Math.round((completedRequired / 4) * 100);
  };

  // Calculate streak
  useEffect(() => {
    const calculateStreak = () => {
      let streak = 0;
      let currentDate = new Date();

      for (let i = 0; i < 30; i++) { // Check last 30 days
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayChecklist = getChecklistForDate(dateStr);
        const dayCompletion = calculateCompletion(dayChecklist);

        if (dayCompletion === 100) {
          streak++;
        } else {
          break;
        }

        currentDate.setDate(currentDate.getDate() - 1);
      }

      setStreakCount(streak);
    };

    calculateStreak();
  }, [checklist]);

  useEffect(() => {
    setChecklist(getChecklistForDate(today));
  }, [today]);

  const handleChange = (item, value) => {
    const updated = { ...checklist, [item]: value };
    if (item === 'workout' && value === true) {
      // Mark workout as done in active plan
      const activePlan = getActiveWeeklyPlan();
      if (activePlan) {
        // Logic to mark today's workout as done - simplified
        // In real implementation, find today's day in plan and mark as completed
        console.log('Workout completed, updating active plan');
      }
    }
    setChecklist(updated);
    setChecklistForDate(today, updated);

    // Check for 100% completion
    const newCompletion = calculateCompletion(updated);
    if (newCompletion === 100 && calculateCompletion(checklist) < 100) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  };

  const markAllComplete = () => {
    const completed = {
      ...checklist,
      breakfast: true,
      water: 8,
      workout: true,
      sleep: true,
      supplements: true,
      steps: 10000
    };
    setChecklist(completed);
    setChecklistForDate(today, completed);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const completion = calculateCompletion(checklist);

  return (
    <div className="daily-checklist">
      <Confetti show={showConfetti} />

      <div className="checklist-header">
        <h2>📋 Daily Routine Tracker</h2>
        <p className="checklist-subtitle">
          {new Date(today).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>

      {/* Progress Overview */}
      <div className="progress-overview">
        <Card className="progress-card">
          <div className="progress-content">
            <div className="progress-ring">
              <div className="ring-background"></div>
              <div
                className="ring-progress"
                style={{ '--progress': `${completion}%` }}
              ></div>
              <div className="progress-text">
                <div className="progress-percentage">{completion}%</div>
                <div className="progress-label">Complete</div>
              </div>
            </div>
            <div className="progress-stats">
              <div className="stat-item">
                <Badge variant={streakCount > 0 ? "success" : "secondary"}>
                  🔥 {streakCount} day streak
                </Badge>
              </div>
              <div className="stat-item">
                <span className="stat-label">Tasks Done:</span>
                <span className="stat-value">
                  {[
                    checklist.breakfast,
                    checklist.water >= 8,
                    checklist.workout,
                    checklist.sleep
                  ].filter(Boolean).length}/4
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="quick-actions-card">
          <div className="quick-actions">
            <Button
              onClick={markAllComplete}
              variant="primary"
              className="mark-all-btn"
            >
              ✨ Mark All Complete
            </Button>
            {completion === 100 && (
              <div className="celebration-message">
                🎉 Perfect day! Keep it up!
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Tasks List */}
      <div className="tasks-grid">
        {/* Breakfast Task */}
        <Card className={`task-card ${checklist.breakfast ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">🥐</div>
            <div className="task-info">
              <h3 className="task-title">Breakfast</h3>
              <p className="task-description">Start your day with nutritious fuel</p>
            </div>
            <IconButton
              onClick={() => handleChange('breakfast', !checklist.breakfast)}
              variant={checklist.breakfast ? "primary" : "ghost"}
              size="large"
              aria-label={checklist.breakfast ? "Mark breakfast as incomplete" : "Mark breakfast as complete"}
            >
              {checklist.breakfast ? '✓' : '○'}
            </IconButton>
          </div>
        </Card>

        {/* Water Intake Task */}
        <Card className={`task-card ${checklist.water >= 8 ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">💧</div>
            <div className="task-info">
              <h3 className="task-title">Water Intake</h3>
              <div className="water-controls">
                <div className="water-display">
                  <span className="water-count">{checklist.water}</span>
                  <span className="water-unit">glasses</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={checklist.water}
                  onChange={(e) => handleChange('water', parseInt(e.target.value))}
                  className="water-slider"
                  aria-label={`Water intake: ${checklist.water} glasses`}
                />
                <div className="water-goal">
                  Goal: 8+ glasses
                  {checklist.water >= 8 && <Badge variant="success" size="small">✓</Badge>}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Workout Task */}
        <Card className={`task-card ${checklist.workout ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">🏋️</div>
            <div className="task-info">
              <h3 className="task-title">Workout</h3>
              <p className="task-description">Complete your daily exercise routine</p>
            </div>
            <IconButton
              onClick={() => handleChange('workout', !checklist.workout)}
              variant={checklist.workout ? "primary" : "ghost"}
              size="large"
              aria-label={checklist.workout ? "Mark workout as incomplete" : "Mark workout as complete"}
            >
              {checklist.workout ? '✓' : '○'}
            </IconButton>
          </div>
        </Card>

        {/* Sleep Task */}
        <Card className={`task-card ${checklist.sleep ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">😴</div>
            <div className="task-info">
              <h3 className="task-title">Sleep</h3>
              <p className="task-description">Get 7+ hours of quality rest</p>
            </div>
            <IconButton
              onClick={() => handleChange('sleep', !checklist.sleep)}
              variant={checklist.sleep ? "primary" : "ghost"}
              size="large"
              aria-label={checklist.sleep ? "Mark sleep as incomplete" : "Mark sleep as complete"}
            >
              {checklist.sleep ? '✓' : '○'}
            </IconButton>
          </div>
        </Card>

        {/* Optional Tasks */}
        <Card className={`task-card optional ${checklist.supplements ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">💊</div>
            <div className="task-info">
              <h3 className="task-title">Supplements</h3>
              <p className="task-description">Take your daily supplements (optional)</p>
              <Badge variant="secondary" size="small">Optional</Badge>
            </div>
            <IconButton
              onClick={() => handleChange('supplements', !checklist.supplements)}
              variant={checklist.supplements ? "primary" : "ghost"}
              size="large"
              aria-label={checklist.supplements ? "Mark supplements as not taken" : "Mark supplements as taken"}
            >
              {checklist.supplements ? '✓' : '○'}
            </IconButton>
          </div>
        </Card>

        {/* Steps Task */}
        <Card className={`task-card optional ${(checklist.steps || 0) >= 10000 ? 'completed' : ''}`}>
          <div className="task-content">
            <div className="task-icon">🚶</div>
            <div className="task-info">
              <h3 className="task-title">Daily Steps</h3>
              <div className="steps-controls">
                <div className="steps-input-group">
                  <input
                    type="number"
                    min="0"
                    value={checklist.steps || 0}
                    onChange={(e) => handleChange('steps', parseInt(e.target.value) || 0)}
                    className="steps-input"
                    placeholder="0"
                    aria-label="Step count input"
                  />
                  <span className="steps-label">steps</span>
                </div>
                <div className="steps-goal">
                  Goal: 10,000+ steps
                  {(checklist.steps || 0) >= 10000 && <Badge variant="success" size="small">✓</Badge>}
                </div>
              </div>
              <Badge variant="secondary" size="small">Optional</Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Motivation Message */}
      {completion > 0 && completion < 100 && (
        <Card className="motivation-card">
          <div className="motivation-content">
            <div className="motivation-icon">💪</div>
            <div className="motivation-text">
              <h3>Keep Going!</h3>
              <p>You're {100 - completion}% away from completing your daily routine. You've got this!</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default DailyChecklist;