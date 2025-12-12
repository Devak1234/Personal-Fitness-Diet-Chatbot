import { useState } from 'react';
import { exercises } from '../data/comprehensiveWorkoutsData';
import { foods } from '../data/nutritionData';
import { exerciseImages, foodImages, fallbackImages } from '../data/sampleImages';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import DayCard from '../components/ui/DayCard';
import ExerciseSwapModal from '../components/workout/ExerciseSwapModal';
import { getFitnessResponse } from '../utils/aiClient';
import '../styles/weekly-plan.css';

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
  const [selectedWorkoutDay, setSelectedWorkoutDay] = useState(null);
  const [selectedDietDay, setSelectedDietDay] = useState(0);
  const [reviewResponse, setReviewResponse] = useState(null);
  const [isReviewLoading, setIsReviewLoading] = useState(false);
  const [swapModalData, setSwapModalData] = useState(null);

  const handleSettingChange = (field, value) => {
    setPlanSettings(prev => ({ ...prev, [field]: value }));
  };

  const generateWeeklyWorkoutPlan = () => {
    const { experienceLevel, daysPerWeek } = planSettings;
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
    const { dietType } = planSettings;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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
      // Plan set as active - toast notification could be added here
    }
  };

  const getRecommendedSetsReps = (exercise, goal) => {
    return exercise.recommendedSetsReps[goal.toLowerCase().replace(' / muscle gain', '').replace(' ', '')] ||
           exercise.recommendedSetsReps.weightLoss;
  };

  const getExerciseImage = (exerciseName) => {
    const key = exerciseName.toLowerCase().replace(/\s+/g, '_');
    return exerciseImages[key] || fallbackImages.exercise;
  };

  const getFoodImage = (foodName) => {
    const key = foodName.toLowerCase().replace(/\s+/g, '_');
    return foodImages[key] || fallbackImages.food;
  };

  const regenerateWorkoutDay = (dayIndex) => {
    // Regenerate exercises for that day
    const dayPlan = weeklyWorkoutPlan[dayIndex];
    const newExercises = exercises.filter(ex =>
      dayPlan.muscles.includes(ex.primaryMuscle) &&
      ex.difficulty.toLowerCase() === planSettings.experienceLevel.toLowerCase()
    ).slice(0, 5);
    setWeeklyWorkoutPlan(prev => prev.map((d, i) => i === dayIndex ? { ...d, exercises: newExercises } : d));
  };

  const regenerateDietDay = (dayIndex) => {
    // Regenerate diet for that day
    // Similar logic as generateWeeklyDietPlan but for one day
    const day = weeklyDietPlan[dayIndex].day;
    let availableFoods = foods.filter(food => {
      if (planSettings.dietType === 'Veg' && food.dietType === 'Non-Veg') return false;
      if (planSettings.dietType === 'Vegan' && (food.dietType === 'Non-Veg' || food.dietType === 'Egg')) return false;
      if (planSettings.dietType === 'Egg' && food.dietType === 'Non-Veg') return false;
      return true;
    });

    const breakfastFoods = availableFoods.filter(f => f.category.includes('High Protein')).slice(0, 2);
    const lunchFoods = availableFoods.filter(f => f.category.includes('Vegetarian')).slice(0, 3);
    const dinnerFoods = availableFoods.filter(f => f.category.includes('Vegetarian')).slice(3, 6);
    const snackFoods = availableFoods.filter(f => f.category.includes('Budget Foods')).slice(0, 2);

    const allMealFoods = [...breakfastFoods, ...lunchFoods, ...dinnerFoods, ...snackFoods];
    const totalCalories = allMealFoods.reduce((sum, food) => sum + food.calories, 0);
    const totalProtein = allMealFoods.reduce((sum, food) => sum + food.protein, 0);

    const newDayPlan = {
      day,
      meals: {
        breakfast: breakfastFoods,
        midSnack: [snackFoods[0]].filter(Boolean),
        lunch: lunchFoods.slice(0, 3),
        eveningSnack: [snackFoods[1]].filter(Boolean),
        dinner: dinnerFoods.slice(0, 3)
      },
      approxCalories: Math.round(totalCalories * 0.8),
      approxProtein: Math.round(totalProtein * 0.8)
    };

    setWeeklyDietPlan(prev => prev.map((d, i) => i === dayIndex ? newDayPlan : d));
  };

  const handleSwapExercise = (dayIndex, currentExercise, newExercise) => {
    setWeeklyWorkoutPlan(prev => prev.map((day, i) =>
      i === dayIndex
        ? {
            ...day,
            exercises: day.exercises.map(ex =>
              ex.id === currentExercise.id ? newExercise : ex
            )
          }
        : day
    ));
  };

  const openSwapModal = (dayIndex, exerciseIndex) => {
    const dayPlan = weeklyWorkoutPlan[dayIndex];
    const exercise = dayPlan.exercises[exerciseIndex];
    setSwapModalData({
      dayIndex,
      exerciseIndex,
      currentExercise: exercise,
      dayName: dayPlan.day.toLowerCase()
    });
  };

  const handleReviewPlan = async () => {
    if (!weeklyWorkoutPlan || !weeklyDietPlan) return;

    setIsReviewLoading(true);
    try {
      const reviewMessage = `Please review this weekly fitness and diet plan for a ${profile.age} year old ${profile.gender} with goal ${planSettings.goal}, experience ${planSettings.experienceLevel}, ${planSettings.daysPerWeek} workout days, diet type ${planSettings.dietType}.

Workout Plan: ${JSON.stringify(weeklyWorkoutPlan)}

Diet Plan: ${JSON.stringify(weeklyDietPlan)}

Provide suggestions for improvements, balance, and any concerns.`;

      const response = await getFitnessResponse([{
        id: Date.now(),
        sender: 'user',
        text: reviewMessage,
        timestamp: new Date().toISOString()
      }], profile, {}, {});

      setReviewResponse(response);
    } catch {
      setReviewResponse('Sorry, unable to get review at this time.');
    } finally {
      setIsReviewLoading(false);
    }
  };

  return (
    <div className="weekly-plan-page">
      <div className="page-header">
        <div className="header-content">
          <h1>My Weekly Plan</h1>
          <p className="page-subtitle">Create and customize your personalized weekly fitness and nutrition plan</p>
        </div>
        {weeklyWorkoutPlan && weeklyDietPlan && (
          <div className="page-actions">
            <Button onClick={handleReviewPlan} variant="outline" disabled={isReviewLoading}>
              {isReviewLoading ? 'Getting Review...' : 'Ask AI to Review This Plan'}
            </Button>
            <Button onClick={() => alert('Export coming soon!')} variant="outline">Export Plan</Button>
          </div>
        )}
      </div>

      {/* Plan Setup Card */}
      <Card title="Plan Configuration" subtitle="Customize your fitness goals and preferences">
        <div className="setup-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">🎯 Goal</label>
              <select
                value={planSettings.goal}
                onChange={(e) => handleSettingChange('goal', e.target.value)}
                className="form-select"
              >
                <option value="Weight Gain">Weight Gain</option>
                <option value="Weight Loss">Weight Loss</option>
                <option value="Strength / Muscle Gain">Strength / Muscle Gain</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">💪 Experience Level</label>
              <select
                value={planSettings.experienceLevel}
                onChange={(e) => handleSettingChange('experienceLevel', e.target.value)}
                className="form-select"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">📅 Workout Days per Week</label>
              <select
                value={planSettings.daysPerWeek}
                onChange={(e) => handleSettingChange('daysPerWeek', e.target.value)}
                className="form-select"
              >
                <option value="3 days">3 days</option>
                <option value="4 days">4 days</option>
                <option value="5 days">5 days</option>
                <option value="6 days">6 days</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">🥗 Diet Type</label>
              <select
                value={planSettings.dietType}
                onChange={(e) => handleSettingChange('dietType', e.target.value)}
                className="form-select"
              >
                <option value="Veg">Vegetarian</option>
                <option value="Non-Veg">Non-Vegetarian</option>
                <option value="Egg">Egg-based</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <Button onClick={generatePlan} variant="primary" size="large">
              🚀 Generate Weekly Plan
            </Button>
          </div>
        </div>
      </Card>

      {/* Weekly Workout Plan */}
      {weeklyWorkoutPlan && (
        <Card title="🏋️ Weekly Workout Plan" subtitle={`${planSettings.daysPerWeek} workout days • ${planSettings.experienceLevel} level`}>
          <div className="weekly-grid container">
            {weeklyWorkoutPlan.map((dayPlan, index) => (
              <DayCard
                key={index}
                dayName={dayPlan.day}
                metaText={dayPlan.focus}
                isExpanded={selectedWorkoutDay === index}
                onView={() => setSelectedWorkoutDay(selectedWorkoutDay === index ? null : index)}
                onRegenerate={() => regenerateWorkoutDay(index)}
                onEdit={() => openSwapModal(index, 0)}
              >
                {selectedWorkoutDay === index && (
                  <div className="exercise-list">
                    {dayPlan.exercises.map((exercise, idx) => (
                      <div key={idx} className="exercise-item">
                        <img
                          src={getExerciseImage(exercise.name)}
                          alt={exercise.name}
                          className="exercise-image"
                          onError={(e) => { e.target.src = fallbackImages.exercise; }}
                        />
                        <div className="exercise-content">
                          <div className="exercise-header">
                            <h4>{exercise.name}</h4>
                            <span className="exercise-muscle">{exercise.primaryMuscle}</span>
                          </div>
                          <div className="exercise-details">
                            <span className="exercise-sets">🎯 {getRecommendedSetsReps(exercise, planSettings.goal)}</span>
                            <span className="exercise-equipment">🏋️ {exercise.equipment}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </DayCard>
            ))}
          </div>
        </Card>
      )}

      {/* Weekly Diet Plan */}
      {weeklyDietPlan && (
        <Card title="🥗 Weekly Diet Plan" subtitle={`${planSettings.dietType} diet • Balanced nutrition for your goals`}>
          <div className="diet-tabs">
            {weeklyDietPlan.map((dayPlan, index) => (
              <button
                key={index}
                className={`diet-tab-btn ${selectedDietDay === index ? 'active' : ''}`}
                onClick={() => setSelectedDietDay(index)}
              >
                {dayPlan.day.slice(0, 3)}
              </button>
            ))}
          </div>

          {weeklyDietPlan[selectedDietDay] && (
            <div className="diet-details">
              <div className="diet-header">
                <h3>{weeklyDietPlan[selectedDietDay].day}</h3>
                <Button size="small" variant="outline" onClick={() => regenerateDietDay(selectedDietDay)}>
                  🔄 Regenerate Day
                </Button>
              </div>

              <div className="meals-grid">
                <div className="meal-card">
                  <div className="meal-header">
                    <span className="meal-icon">🌅</span>
                    <h4>Breakfast</h4>
                  </div>
                  <ul>
                    {weeklyDietPlan[selectedDietDay].meals.breakfast.map((food, idx) => (
                      <li key={idx}>
                        <img
                          src={getFoodImage(food.name)}
                          alt={food.name}
                          className="food-image"
                          onError={(e) => { e.target.src = fallbackImages.food; }}
                        />
                        <div className="food-info">
                          <div className="food-name">{food.name}</div>
                          <div className="food-nutrition">~{food.calories} cal, {food.protein}g protein</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {weeklyDietPlan[selectedDietDay].meals.midSnack.length > 0 && (
                  <div className="meal-card">
                    <div className="meal-header">
                      <span className="meal-icon">☕</span>
                      <h4>Mid-morning Snack</h4>
                    </div>
                    <ul>
                      {weeklyDietPlan[selectedDietDay].meals.midSnack.map((food, idx) => (
                        <li key={idx}>
                          <img
                            src={getFoodImage(food.name)}
                            alt={food.name}
                            className="food-image"
                            onError={(e) => { e.target.src = fallbackImages.food; }}
                          />
                          <div className="food-info">
                            <div className="food-name">{food.name}</div>
                            <div className="food-nutrition">~{food.calories} cal</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="meal-card">
                  <div className="meal-header">
                    <span className="meal-icon">🌞</span>
                    <h4>Lunch</h4>
                  </div>
                  <ul>
                    {weeklyDietPlan[selectedDietDay].meals.lunch.map((food, idx) => (
                      <li key={idx}>
                        <img
                          src={getFoodImage(food.name)}
                          alt={food.name}
                          className="food-image"
                          onError={(e) => { e.target.src = fallbackImages.food; }}
                        />
                        <div className="food-info">
                          <div className="food-name">{food.name}</div>
                          <div className="food-nutrition">~{food.calories} cal, {food.protein}g protein</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {weeklyDietPlan[selectedDietDay].meals.eveningSnack.length > 0 && (
                  <div className="meal-card">
                    <div className="meal-header">
                      <span className="meal-icon">🌆</span>
                      <h4>Evening Snack</h4>
                    </div>
                    <ul>
                      {weeklyDietPlan[selectedDietDay].meals.eveningSnack.map((food, idx) => (
                        <li key={idx}>
                          <img
                            src={getFoodImage(food.name)}
                            alt={food.name}
                            className="food-image"
                            onError={(e) => { e.target.src = fallbackImages.food; }}
                          />
                          <div className="food-info">
                            <div className="food-name">{food.name}</div>
                            <div className="food-nutrition">~{food.calories} cal</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="meal-card">
                  <div className="meal-header">
                    <span className="meal-icon">🌙</span>
                    <h4>Dinner</h4>
                  </div>
                  <ul>
                    {weeklyDietPlan[selectedDietDay].meals.dinner.map((food, idx) => (
                      <li key={idx}>
                        <img
                          src={getFoodImage(food.name)}
                          alt={food.name}
                          className="food-image"
                          onError={(e) => { e.target.src = fallbackImages.food; }}
                        />
                        <div className="food-info">
                          <div className="food-name">{food.name}</div>
                          <div className="food-nutrition">~{food.calories} cal, {food.protein}g protein</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="nutrition-summary-card">
                <div className="nutrition-stat">
                  <span className="stat-label">🔥 Daily Calories</span>
                  <span className="stat-value">{weeklyDietPlan[selectedDietDay].approxCalories}</span>
                </div>
                <div className="nutrition-stat">
                  <span className="stat-label">💪 Daily Protein</span>
                  <span className="stat-value">{weeklyDietPlan[selectedDietDay].approxProtein}g</span>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Set as Active Plan */}
      {weeklyWorkoutPlan && weeklyDietPlan && (
        <Card title="🎯 Activate Your Plan" subtitle="Make this your active weekly plan for tracking and reminders">
          <div className="activate-plan-content">
            <div className="plan-benefits">
              <h4>✨ What happens when you activate this plan:</h4>
              <ul>
                <li>📅 Daily workout reminders in the sidebar</li>
                <li>📊 Progress tracking integration</li>
                <li>✅ Daily checklist updates</li>
                <li>🤖 AI chat context awareness</li>
              </ul>
            </div>
            <Button onClick={setAsActivePlan} variant="primary" size="large">
              🚀 Set This As My Active Plan
            </Button>
          </div>
        </Card>
      )}

      {/* AI Coach Review */}
      {reviewResponse && (
        <Card title="AI Coach Feedback">
          <div style={{ whiteSpace: 'pre-wrap' }}>{reviewResponse}</div>
        </Card>
      )}

      {/* Exercise Swap Modal */}
      {swapModalData && (
        <ExerciseSwapModal
          isOpen={!!swapModalData}
          onClose={() => setSwapModalData(null)}
          currentExercise={swapModalData.currentExercise}
          day={swapModalData.dayName}
          onSwapExercise={(day, currentEx, newEx) =>
            handleSwapExercise(swapModalData.dayIndex, currentEx, newEx)
          }
        />
      )}
    </div>
  );
}

export default WeeklyPlanPage;