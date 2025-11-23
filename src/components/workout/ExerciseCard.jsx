import '../../styles/ExerciseCard.css';

function ExerciseCard({ exercise, onClick }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return '#28a745';
      case 'intermediate': return '#ffc107';
      case 'advanced': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div className="exercise-card" onClick={onClick}>
      <div className="exercise-image">
        <img src={exercise.imageUrl} alt={exercise.name} />
        <div
          className="difficulty-badge"
          style={{ backgroundColor: getDifficultyColor(exercise.difficulty) }}
        >
          {exercise.difficulty}
        </div>
      </div>

      <div className="exercise-info">
        <h3 className="exercise-name">{exercise.name}</h3>
        <p className="exercise-muscle">
          Primary: {exercise.primaryMuscle}
          {exercise.subRegion && ` (${exercise.subRegion})`}
        </p>
        <p className="exercise-equipment">Equipment: {exercise.equipment}</p>

        <div className="exercise-actions">
          <button className="view-tutorial-btn">View Tutorial</button>
          <button className="add-to-plan-btn">Add to Plan</button>
        </div>
      </div>
    </div>
  );
}

export default ExerciseCard;