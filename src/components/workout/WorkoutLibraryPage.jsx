import { useState, useMemo, useEffect } from 'react';
import ExerciseCard from './ExerciseCard';
import ExerciseDetailModal from './ExerciseDetailModal';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import '../../styles/WorkoutLibraryPage.css';

function WorkoutLibraryPage({ onSelectExercise }) {
  const [allExercises, setAllExercises] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMuscle, setSelectedMuscle] = useState('Chest');
  const [goalFilter, setGoalFilter] = useState('all');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [expandedSections, setExpandedSections] = useState({});
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Lazy load workout data
    import('../../data/workoutsData').then(module => {
      setAllExercises(module.exercises);
      setMuscleGroups(module.muscleGroups);
      setLoading(false);
    });
  }, []);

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

  const exercisesBySubRegion = useMemo(() => {
    const grouped = {};
    filteredExercises.forEach(exercise => {
      const subRegion = exercise.subRegion || 'General';
      if (!grouped[subRegion]) {
        grouped[subRegion] = {
          beginner: [],
          intermediate: [],
          advanced: []
        };
      }
      grouped[subRegion][exercise.difficulty.toLowerCase()].push(exercise);
    });
    return grouped;
  }, [filteredExercises]);

  const toggleSection = (sectionKey) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  const handleExerciseClick = (exercise) => {
    setSelectedExercise(exercise);
    setIsModalOpen(true);
  };

  const handleAddToPlan = (exercise, day) => {
    // Handle adding to plan - this would integrate with weekly plan
    console.log('Adding to plan:', exercise.name, 'on', day);
  };

  const handleToggleFavorite = (exercise, isFavorite) => {
    // Handle favorite toggle - would integrate with favorites system
    console.log('Toggling favorite for:', exercise.name, isFavorite);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return '#28a745';
      case 'intermediate': return '#ffc107';
      case 'advanced': return '#dc3545';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="workout-library-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading workout library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="workout-library-page">
      <div className="workout-header">
        <div className="header-content">
          <h1>🏋️ Workout Library</h1>
          <p className="header-subtitle">Discover exercises and build your perfect workout routine</p>
        </div>
        <div className="header-stats">
          <Badge variant="secondary">{filteredExercises.length} exercises</Badge>
        </div>
      </div>

      <Card title="🎯 Filters & Muscle Groups" subtitle="Find exercises that match your goals and equipment">
        <div className="filters-section">
          <div className="muscle-groups-section">
            <h4>💪 Target Muscle Groups:</h4>
            <div className="muscle-buttons">
              {muscleGroups.map(muscle => (
                <Button
                  key={muscle}
                  variant={selectedMuscle === muscle ? 'primary' : 'outline'}
                  size="small"
                  onClick={() => setSelectedMuscle(muscle)}
                >
                  {muscle}
                </Button>
              ))}
            </div>
          </div>

          <div className="additional-filters">
            <div className="filter-row">
              <div className="filter-group">
                <label className="filter-label">🎯 Goal:</label>
                <select
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Goals</option>
                  <option value="strength">Strength</option>
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="weight_loss">Weight Loss</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">🏋️ Equipment:</label>
                <select
                  value={equipmentFilter}
                  onChange={(e) => setEquipmentFilter(e.target.value)}
                  className="filter-select"
                >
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
      </Card>

      <div className="exercises-section">
        <div className="section-header">
          <h2>💪 Available Exercises</h2>
          <div className="results-count">
            {filteredExercises.length} result{filteredExercises.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="exercises-by-subregion">
          {Object.entries(exercisesBySubRegion).map(([subRegion, difficulties]) => {
            const totalExercises = Object.values(difficulties).flat().length;
            if (totalExercises === 0) return null;

            return (
              <Card key={subRegion} className="subregion-card">
                <div className="subregion-header">
                  <button
                    className="subregion-toggle"
                    onClick={() => toggleSection(subRegion)}
                  >
                    <span className="subregion-name">{subRegion}</span>
                    <span className="exercise-count">({totalExercises} exercises)</span>
                    <span className="toggle-icon">{expandedSections[subRegion] ? '▼' : '▶'}</span>
                  </button>
                </div>

                {expandedSections[subRegion] && (
                  <div className="difficulties-container">
                    {['beginner', 'intermediate', 'advanced'].map(difficulty => {
                      const exercises = difficulties[difficulty];
                      if (exercises.length === 0) return null;

                      return (
                        <div key={difficulty} className="difficulty-section">
                          <button
                            className="difficulty-toggle"
                            onClick={() => toggleSection(`${subRegion}-${difficulty}`)}
                            style={{ borderColor: getDifficultyColor(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) }}
                          >
                            <span
                              className="difficulty-badge"
                              style={{ backgroundColor: getDifficultyColor(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) }}
                            >
                              {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                            </span>
                            <span className="exercise-count">({exercises.length})</span>
                            <span className="toggle-icon">{expandedSections[`${subRegion}-${difficulty}`] ? '▼' : '▶'}</span>
                          </button>

                          {expandedSections[`${subRegion}-${difficulty}`] && (
                            <div className="exercises-grid">
                              {exercises.map(exercise => (
                                <ExerciseCard
                                  key={exercise.id}
                                  exercise={exercise}
                                  onClick={() => handleExerciseClick(exercise)}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {filteredExercises.length === 0 && (
          <Card>
            <div className="no-exercises">
              <h3>🏋️ No exercises found</h3>
              <p>Try adjusting your muscle group or filter criteria to find more exercises.</p>
              <Button onClick={() => { setSelectedMuscle('Chest'); setGoalFilter('all'); setEquipmentFilter('all'); }} variant="outline">
                Clear Filters
              </Button>
            </div>
          </Card>
        )}
      </div>

      <ExerciseDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        exercise={selectedExercise}
        onAddToPlan={handleAddToPlan}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

export default WorkoutLibraryPage;