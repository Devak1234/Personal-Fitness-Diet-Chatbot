import '../../styles/ExerciseCard.css';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

function ExerciseCard({ exercise, onClick }) {
  const getDifficultyVariant = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <div className="exercise-card" onClick={onClick}>
      <div className="exercise-image">
        <img
          src={exercise.imageUrl || '/images/workouts/placeholder-workout.png'}
          alt={exercise.name}
          onError={(e) => e.target.src = '/images/workouts/placeholder-workout.png'}
        />
        <div className="exercise-badges">
          <Badge variant={getDifficultyVariant(exercise.difficulty)} size="small">
            {exercise.difficulty}
          </Badge>
          <Badge variant="default" size="small">
            {exercise.equipment}
          </Badge>
        </div>
      </div>

      <div className="exercise-info">
        <h3 className="exercise-name">{exercise.name}</h3>
        <p className="exercise-muscle">
          💪 {exercise.primaryMuscle}
          {exercise.subRegion && ` (${exercise.subRegion})`}
        </p>

        <div className="exercise-actions">
          <Button size="small" variant="outline" onClick={(e) => { e.stopPropagation(); onClick(); }}>
            📹 View Details
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ExerciseCard;