import { useState, useEffect } from 'react';
import '../styles/DailyChecklist.css';

function DailyChecklist() {
  const today = new Date().toISOString().split('T')[0];
  const [checklist, setChecklist] = useState({
    breakfast: false,
    water: 0,
    workout: false,
    sleep: false
  });

  useEffect(() => {
    const saved = localStorage.getItem(`dailyChecklist_${today}`);
    if (saved) {
      setChecklist(JSON.parse(saved));
    }
  }, [today]);

  const handleChange = (item, value) => {
    const updated = { ...checklist, [item]: value };
    setChecklist(updated);
    localStorage.setItem(`dailyChecklist_${today}`, JSON.stringify(updated));
  };

  const completion = Math.round(((checklist.breakfast ? 1 : 0) + (checklist.workout ? 1 : 0) + (checklist.sleep ? 1 : 0) + (checklist.water >= 8 ? 1 : 0)) / 4 * 100);

  return (
    <div className="daily-checklist">
      <h3>Daily Habit Checklist ({today})</h3>
      <div className="completion">Completion: {completion}%</div>
      <div className="items">
        <label>
          <input type="checkbox" checked={checklist.breakfast} onChange={() => handleChange('breakfast', !checklist.breakfast)} />
          Ate breakfast?
        </label>
        <div className="water-item">
          <label>Water intake: {checklist.water} glasses</label>
          <input
            type="range"
            min="0"
            max="10"
            value={checklist.water}
            onChange={(e) => handleChange('water', parseInt(e.target.value))}
          />
          <span>Goal: 8+ glasses</span>
        </div>
        <label>
          <input type="checkbox" checked={checklist.workout} onChange={() => handleChange('workout', !checklist.workout)} />
          Completed workout?
        </label>
        <label>
          <input type="checkbox" checked={checklist.sleep} onChange={() => handleChange('sleep', !checklist.sleep)} />
          Slept 7+ hours?
        </label>
      </div>
    </div>
  );
}

export default DailyChecklist;