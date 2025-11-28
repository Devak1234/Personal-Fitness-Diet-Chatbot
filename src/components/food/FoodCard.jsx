import '../../styles/FoodCard.css';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

function FoodCard({ food, onClick, onAddToToday }) {
  const getCategoryBadges = () => {
    // Use the new tags system, limit to 2 badges for display
    return food.tags?.slice(0, 2) || [];
  };

  return (
    <div className="food-card" onClick={onClick}>
      <div className="food-image">
        <img src={food.imageUrl || '/images/foods/placeholder-food.png'} alt={food.name} onError={(e) => e.target.src = '/images/foods/placeholder-food.png'} />
      </div>
      <div className="food-info">
        <h3 className="food-name">{food.name}</h3>
        <div className="food-macros">
          <div className="macro-item">
            <span className="macro-value">{food.protein}g</span>
            <span className="macro-label">Protein</span>
          </div>
          <div className="macro-item">
            <span className="macro-value">{food.calories}</span>
            <span className="macro-label">Cal</span>
          </div>
        </div>
        <div className="food-badges">
          {getCategoryBadges().map(badge => (
            <Badge key={badge} variant="secondary" size="small">
              {badge}
            </Badge>
          ))}
        </div>
        {onAddToToday && (
          <div className="food-actions">
            <Button size="small" onClick={(e) => { e.stopPropagation(); onAddToToday(food); }}>Add to Today</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default FoodCard;