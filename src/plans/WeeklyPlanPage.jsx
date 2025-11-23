import { useState, useEffect } from 'react';
import { exercises } from '../data/comprehensiveWorkoutsData';
import { foods } from '../data/nutritionData';
import '../styles/WeeklyPlanPage.css';

function WeeklyPlanPage({ profile, onSetActivePlan }) {
  const [planSettings, setPlanSettings] = useState({
    goal: profile?.goal || 'Weight Loss',
    experienceLevel: 'Beginner',
    daysPerWeek: '4 days',
    dietType: profile?.dietType || 'Veg',
    calorieTarget: ''
  });

  const [weeklyWorkoutPlan, setWeeklyWorkoutPlan] = useState(null);
  const [weeklyDietPlan, setWeeklyDietPlan] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const handleSettingChange = (field, value) => {
    setPlanSettings(prev => ({ ...prev, [field]: value }));
  };

  const generateWeeklyWorkoutPlan = () => {
    const { goal, experienceLevel, daysPerWeek } = planSettings;
    const days = parseInt(daysPerWeek.split(' ')[0]);

    // Define workout splits based on days per week
    const workoutSplits = {
      3: [
        { day: 'Monday', focus: 'Full Body A', muscles: ['Chest', 'Back', 'Legs', 'Abs'] },
        { day: 'Wednesday', focus: 'Full Body B', muscles: ['Shoulders', 'Biceps', 'Triceps', 'Legs'] },
        { day: 'Friday', focus: 'Full Body C', muscles: ['Chest', 'Back', 'Abs', 'Legs'] }
      ],
      4: [
        { day: 'Monday', focus: 'Upper Body', muscles: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'] },
        { day: 'Tuesday', focus: 'Lower Body', muscles: ['Legs', 'Abs'] },
        { day: 'Thursday', focus: 'Push', muscles: ['Chest', 'Shoulders', 'Triceps'] },
        { day: 'Friday', focus: 'Pull', muscles: ['Back', 'Biceps', 'Abs'] }
      ],
      5: [
        { day: 'Monday', focus: 'Chest + Triceps', muscles: ['Chest', 'Triceps'] },
        { day: 'Tuesday', focus: 'Back + Biceps', muscles: ['Back', 'Biceps'] },
        { day: 'Wednesday', focus: 'Legs + Abs', muscles: ['Legs', 'Abs'] },
        { day: 'Thursday', focus: 'Shoulders + Abs', muscles: ['Shoulders', 'Abs'] },
        { day: 'Friday', focus: 'Full Body', muscles: ['Chest', 'Back', 'Legs'] }
      ],
      6: [
        { day: 'Monday', focus: 'Chest + Triceps', muscles: ['Chest', 'Triceps'] },
        { day: 'Tuesday', focus: 'Back + Biceps', muscles: ['Back', 'Biceps'] },
        { day: 'Wednesday', focus: 'Legs', muscles: ['Legs'] },
        { day: 'Thursday', focus: 'Shoulders + Abs', muscles: ['Shoulders', 'Abs'] },
        { day: 'Friday', focus: 'Full Body', muscles: ['Chest', 'Back', 'Legs'] },
        { day: 'Saturday', focus: 'Core + Cardio', muscles: ['Abs'] }
      ]
    };

    const selectedSplit = workoutSplits[days] || workoutSplits[4];

    const workoutPlan = selectedSplit.map(dayPlan => {
      // Filter exercises based on muscles and experience level
      const dayExercises = exercises.filter(ex =>
        dayPlan.muscles.includes(ex.primaryMuscle) &&
        ex.difficulty.toLowerCase() === experienceLevel.toLowerCase()
      ).slice(0, 5); // Limit to 5 exercises per day

      return {
        ...dayPlan,
        exercises: dayExercises
      };
    });

    setWeeklyWorkoutPlan(workoutPlan);
  };

  const generateWeeklyDietPlan = () => {
    const { goal, dietType } = planSettings;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Define calorie targets based on goal
    const calorieTargets = {
      'Weight Gain': { min: 2500, max: 3000 },
      'Weight Loss': { min: 1800, max: 2200 },
      'Strength / Muscle Gain': { min: 2200, max: 2600 }
    };

    const target = calorieTargets[goal] || calorieTargets['Weight Loss'];

    const dietPlan = days.map(day => {
      // Filter foods based on diet type
      let availableFoods = foods.filter(food => {
        if (dietType === 'Veg' && food.dietType === 'Non-Veg') return false;
        if (dietType === 'Vegan' && (food.dietType === 'Non-Veg' || food.dietType === 'Egg')) return false;
        if (dietType === 'Egg' && food.dietType === 'Non-Veg') return false;
        return true;
      });

      // Select foods for each meal
      const breakfastFoods = availableFoods.filter(f => f.category.includes('High Protein')).slice(0, 2);
      const lunchFoods = availableFoods.filter(f => f.category.includes('Vegetarian')).slice(0, 3);
      const dinnerFoods = availableFoods.filter(f => f.category.includes('Vegetarian')).slice(3, 6);
      const snackFoods = availableFoods.filter(f => f.category.includes('Budget Foods')).slice(0, 2);

      // Calculate approximate nutrition
      const allMealFoods = [...breakfastFoods, ...lunchFoods, ...dinnerFoods, ...snackFoods];
      const totalCalories = allMealFoods.reduce((sum, food) => sum + food.calories, 0);
      const totalProtein = allMealFoods.reduce((sum, food) => sum + food.protein, 0);

      return {
        day,
        meals: {
          breakfast: breakfastFoods,
          midSnack: [snackFoods[0]].filter(Boolean),
          lunch: lunchFoods.slice(0, 3),
          eveningSnack: [snackFoods[1]].filter(Boolean),
          dinner: dinnerFoods.slice(0, 3)
        },
        approxCalories: Math.round(totalCalories * 0.8), // Adjust for realistic portions
        approxProtein: Math.round(totalProtein * 0.8)
      };
    });

    setWeeklyDietPlan(dietPlan);
  };

  const generatePlan = () => {
    generateWeeklyWorkoutPlan();
    generateWeeklyDietPlan();
  };

  const setAsActivePlan = () => {
    if (weeklyWorkoutPlan && weeklyDietPlan) {
      onSetActivePlan({
        workout: weeklyWorkoutPlan,
        diet: weeklyDietPlan,
        settings: planSettings
      });
      alert('Plan set as active! You can now track progress and use checklists.');
    }
  };

  const getRecommendedSetsReps = (exercise, goal) => {
    return exercise.recommendedSetsReps[goal.toLowerCase().replace(' / muscle gain', '').replace(' ', '')] ||
           exercise.recommendedSetsReps.weightLoss;
  };

  return (
    <div className="weekly-plan-page">
      <h1>My Weekly Plan</h1>

      {/* Plan Setup Card */}
      <div className="plan-setup-card">
        <h2>Plan Setup</h2>
        <div className="setup-form">
          <div className="form-row">
            <div className="form-group">
              <label>Goal:</label>
              <select
                value={planSettings.goal}
                onChange={(e) => handleSettingChange('goal', e.target.value)}
              >
                <option value="Weight Gain">Weight Gain</option>
                <option value="Weight Loss">Weight Loss</option>
                <option value="Strength / Muscle Gain">Strength / Muscle Gain</option>
              </select>
            </div>

            <div className="form-group">
              <label>Experience Level:</label>
              <select
                value={planSettings.experienceLevel}
                onChange={(e) => handleSettingChange('experienceLevel', e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Workout Days per Week:</label>
              <select
                value={planSettings.daysPerWeek}
                onChange={(e) => handleSettingChange('daysPerWeek', e.target.value)}
              >
                <option value="3 days">3 days</option>
                <option value="4 days">4 days</option>
                <option value="5 days">5 days</option>
                <option value="6 days">6 days</option>
              </select>
            </div>

            <div className="form-group">
              <label>Diet Type:</label>
              <select
                value={planSettings.dietType}
                onChange={(e) => handleSettingChange('dietType', e.target.value)}
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Egg">Egg</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>
          </div>

          <button className="generate-btn" onClick={generatePlan}>
            Generate Weekly Plan
          </button>
        </div>
      </div>

      {/* Weekly Workout Plan */}
      {weeklyWorkoutPlan && (
        <div className="workout-plan-card">
          <h2>Weekly Workout Plan</h2>
          <div className="workout-table">
            {weeklyWorkoutPlan.map((dayPlan, index) => (
              <div key={index} className="workout-row">
                <div className="day-info">
                  <strong>{dayPlan.day}</strong>
                  <span>{dayPlan.focus}</span>
                </div>
                <button
                  className="view-btn"
                  onClick={() => setSelectedDay(selectedDay === index ? null : index)}
                >
                  {selectedDay === index ? 'Hide' : 'View'} Exercises
                </button>
              </div>
            ))}
          </div>

          {selectedDay !== null && weeklyWorkoutPlan[selectedDay] && (
            <div className="exercise-details">
              <h3>{weeklyWorkoutPlan[selectedDay].day} - {weeklyWorkoutPlan[selectedDay].focus}</h3>
              <div className="exercise-list">
                {weeklyWorkoutPlan[selectedDay].exercises.map((exercise, idx) => (
                  <div key={idx} className="exercise-item">
                    <h4>{exercise.name}</h4>
                    <p><strong>Sets & Reps:</strong> {getRecommendedSetsReps(exercise, planSettings.goal)}</p>
                    <p><strong>Equipment:</strong> {exercise.equipment}</p>
                    <p><strong>Muscle:</strong> {exercise.primaryMuscle}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Weekly Diet Plan */}
      {weeklyDietPlan && (
        <div className="diet-plan-card">
          <h2>Weekly Diet Plan</h2>
          <div className="diet-tabs">
            {weeklyDietPlan.map((dayPlan, index) => (
              <button
                key={index}
                className={`tab-btn ${selectedDay === index ? 'active' : ''}`}
                onClick={() => setSelectedDay(index)}
              >
                {dayPlan.day}
              </button>
            ))}
          </div>

          {selectedDay !== null && weeklyDietPlan[selectedDay] && (
            <div className="diet-details">
              <h3>{weeklyDietPlan[selectedDay].day}</h3>

              <div className="meal-section">
                <h4>Breakfast:</h4>
                <ul>
                  {weeklyDietPlan[selectedDay].meals.breakfast.map((food, idx) => (
                    <li key={idx}>{food.name} (~{food.calories} cal, {food.protein}g protein)</li>
                  ))}
                </ul>
              </div>

              {weeklyDietPlan[selectedDay].meals.midSnack.length > 0 && (
                <div className="meal-section">
                  <h4>Mid-morning Snack:</h4>
                  <ul>
                    {weeklyDietPlan[selectedDay].meals.midSnack.map((food, idx) => (
                      <li key={idx}>{food.name} (~{food.calories} cal)</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="meal-section">
                <h4>Lunch:</h4>
                <ul>
                  {weeklyDietPlan[selectedDay].meals.lunch.map((food, idx) => (
                    <li key={idx}>{food.name} (~{food.calories} cal, {food.protein}g protein)</li>
                  ))}
                </ul>
              </div>

              {weeklyDietPlan[selectedDay].meals.eveningSnack.length > 0 && (
                <div className="meal-section">
                  <h4>Evening Snack:</h4>
                  <ul>
                    {weeklyDietPlan[selectedDay].meals.eveningSnack.map((food, idx) => (
                      <li key={idx}>{food.name} (~{food.calories} cal)</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="meal-section">
                <h4>Dinner:</h4>
                <ul>
                  {weeklyDietPlan[selectedDay].meals.dinner.map((food, idx) => (
                    <li key={idx}>{food.name} (~{food.calories} cal, {food.protein}g protein)</li>
                  ))}
                </ul>
              </div>

              <div className="nutrition-summary">
                <p><strong>Approx. Daily Calories:</strong> {weeklyDietPlan[selectedDay].approxCalories}</p>
                <p><strong>Approx. Daily Protein:</strong> {weeklyDietPlan[selectedDay].approxProtein}g</p>
              </div>

              <button className="regenerate-btn">
                Regenerate Diet For This Day
              </button>
            </div>
          )}
        </div>
      )}

      {/* Set as Active Plan */}
      {weeklyWorkoutPlan && weeklyDietPlan && (
        <div className="active-plan-card">
          <button className="set-active-btn" onClick={setAsActivePlan}>
            Set This As My Active Plan
          </button>
          <p>This will make the plan available in Progress tracking and Checklists.</p>
        </div>
      )}
    </div>
  );
}

export default WeeklyPlanPage;