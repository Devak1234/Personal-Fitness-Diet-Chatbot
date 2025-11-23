import { useState } from 'react';
import { plans } from '../data/plans';
import '../styles/PlansPage.css';

function PlansPage({ onSelectPlan }) {
  const [selectedCategory, setSelectedCategory] = useState('gain');

  const categories = {
    gain: plans.filter(p => p.goalType === 'gain'),
    loss: plans.filter(p => p.goalType === 'loss'),
    strength: plans.filter(p => p.goalType === 'strength')
  };

  const handleSelect = (plan) => {
    onSelectPlan(plan);
    alert(`Selected: ${plan.name}`);
  };

  return (
    <div className="plans-page">
      <h2>Choose Your Plan</h2>
      <div className="category-tabs">
        <button onClick={() => setSelectedCategory('gain')} className={selectedCategory === 'gain' ? 'active' : ''}>Weight Gain</button>
        <button onClick={() => setSelectedCategory('loss')} className={selectedCategory === 'loss' ? 'active' : ''}>Weight Loss</button>
        <button onClick={() => setSelectedCategory('strength')} className={selectedCategory === 'strength' ? 'active' : ''}>Strength Training</button>
      </div>
      <div className="plans-grid">
        {categories[selectedCategory].map(plan => (
          <div key={plan.id} className="plan-card">
            <h3>{plan.name}</h3>
            <p>{plan.details.breakfast ? 'Diet Plan' : 'Workout Plan'}</p>
            <div className="badges">
              <span className="badge">{plan.level}</span>
              {plan.vegetarian && <span className="badge">Vegetarian</span>}
            </div>
            <button onClick={() => handleSelect(plan)} className="select-btn">Use this plan</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlansPage;