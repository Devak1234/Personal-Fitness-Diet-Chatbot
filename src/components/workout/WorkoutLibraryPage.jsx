import { useState, useMemo } from 'react';
import { exercises as allExercises, muscleGroups } from '../../data/workoutsData';
import ExerciseCard from './ExerciseCard';
import '../../styles/WorkoutLibraryPage.css';

function WorkoutLibraryPage({ onSelectExercise }) {
  const [selectedMuscle, setSelectedMuscle] = useState('Chest');
  const [goalFilter, setGoalFilter] = useState('all');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [expandedSections, setExpandedSections] = useState({
    beginner: true,
    intermediate: true,
    advanced: true
  });

  const filteredExercises = useMemo(() => {
    return allExercises.filter(exercise => {
      const matchesMuscle = exercise.primaryMuscle === selectedMuscle;
      const matchesGoal = goalFilter === 'all' || exercise.goalTags.some(tag => {
        const normalizedTag = tag.toLowerCase().replace(' ', '_');
        return normalizedTag === goalFilter;
      });
      const matchesEquipment = equipmentFilter === 'all' || exercise.equipment.toLowerCase() === equipmentFilter;

      return matchesMuscle && matchesGoal && matchesEquipment;
    });
  }, [selectedMuscle, goalFilter, equipmentFilter]);

  const exercisesByDifficulty = useMemo(() => {
    return {
      beginner: filteredExercises.filter(ex => ex.difficulty === 'Beginner'),
      intermediate: filteredExercises.filter(ex => ex.difficulty === 'Intermediate'),
      advanced: filteredExercises.filter(ex => ex.difficulty === 'Advanced')
    };
  }, [filteredExercises]);

  const toggleSection = (difficulty) => {
    setExpandedSections(prev => ({
      ...prev,
      [difficulty]: !prev[difficulty]
    }));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return '#28a745';
      case 'intermediate': return '#ffc107';
      case 'advanced': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div className="workout-library-page">
      <h2>Workout Library</h2>

      <div className="library-filters">
        <div className="filter-section">
          <h3>Muscle Groups</h3>
          <div className="muscle-buttons">
            {muscleGroups.map(muscle => (
              <button
                key={muscle}
                className={`muscle-btn ${selectedMuscle === muscle ? 'active' : ''}`}
                onClick={() => setSelectedMuscle(muscle)}
              >
                {muscle}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h3>Filters</h3>
          <div className="filter-options">
            <div className="filter-group">
              <label>Goal:</label>
              <select value={goalFilter} onChange={(e) => setGoalFilter(e.target.value)}>
                <option value="all">All Goals</option>
                <option value="strength">Strength</option>
                <option value="muscle_gain">Muscle Gain</option>
                <option value="weight_loss">Weight Loss</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Equipment:</label>
              <select value={equipmentFilter} onChange={(e) => setEquipmentFilter(e.target.value)}>
                <option value="all">All Equipment</option>
                <option value="bodyweight">Bodyweight</option>
                <option value="dumbbell">Dumbbell</option>
                <option value="barbell">Barbell</option>
                <option value="machine">Machine</option>
                <option value="cable">Cable</option>
                <option value="plate">Plate</option>
                <option value="bench">Bench</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="exercises-by-difficulty">
        {['beginner', 'intermediate', 'advanced'].map(difficulty => {
          const exercises = exercisesByDifficulty[difficulty];
          if (exercises.length === 0) return null;

          return (
            <div key={difficulty} className="difficulty-section">
              <button
                className="difficulty-toggle"
                onClick={() => toggleSection(difficulty)}
                style={{ borderColor: getDifficultyColor(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) }}
              >
                <span
                  className="difficulty-badge"
                  style={{ backgroundColor: getDifficultyColor(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) }}
                >
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </span>
                <span className="exercise-count">({exercises.length} exercises)</span>
                <span className="toggle-icon">{expandedSections[difficulty] ? '▼' : '▶'}</span>
              </button>

              {expandedSections[difficulty] && (
                <div className="exercises-grid">
                  {exercises.map(exercise => (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      onClick={() => onSelectExercise(exercise)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredExercises.length === 0 && (
        <div className="no-exercises">
          <p>No exercises found matching your filters.</p>
        </div>
      )}
    </div>
  );
}

export default WorkoutLibraryPage;