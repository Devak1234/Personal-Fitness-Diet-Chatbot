import '../../styles/FoodCard.css';

function FoodCard({ food, onClick }) {
  const getCategoryBadges = () => {
    const badges = [];
    if (food.category.includes('High Protein')) badges.push('High Protein');
    if (food.dietType === 'Veg') badges.push('Veg');
    if (food.category.includes('Weight Loss')) badges.push('Weight Loss');
    if (food.category.includes('Muscle Gain')) badges.push('Muscle Gain');
    return badges.slice(0, 2); // Limit to 2 badges
  };

  return (
    <div className="food-card" onClick={onClick}>
      <div className="food-image">
        <img src={food.image} alt={food.name} />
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
            <span key={badge} className="badge">{badge}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FoodCard;