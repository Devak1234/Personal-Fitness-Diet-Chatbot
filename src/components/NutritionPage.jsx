import { useState, useMemo } from 'react';
import { foods } from '../data/nutritionData';
import FoodCard from './food/FoodCard';
import '../styles/NutritionPage.css';

function NutritionPage({ onSelectFood, onGeneratePlan }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  const categories = [
    { id: 'all', name: 'All Foods' },
    { id: 'high-protein', name: 'High Protein' },
    { id: 'weight-loss', name: 'Weight Loss' },
    { id: 'vegetarian', name: 'Vegetarian' },
    { id: 'weight-gain', name: 'Weight Gain' },
    { id: 'strength', name: 'Strength Training' },
    { id: 'budget', name: 'Budget Foods' }
  ];

  const filteredAndSortedFoods = useMemo(() => {
    let filtered = foods.filter(food => {
      const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' ||
        (selectedCategory === 'high-protein' && food.category.includes('High Protein')) ||
        (selectedCategory === 'weight-loss' && food.category.includes('Weight Loss')) ||
        (selectedCategory === 'vegetarian' && food.dietType === 'Veg') ||
        (selectedCategory === 'weight-gain' && food.category.includes('Weight Gain')) ||
        (selectedCategory === 'strength' && food.category.includes('Strength Training')) ||
        (selectedCategory === 'budget' && food.category.includes('Budget Foods'));

      return matchesSearch && matchesCategory;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'protein') return b.protein - a.protein;
      if (sortBy === 'calories') return a.calories - b.calories;
      return a.name.localeCompare(b.name);
    });

    return filtered;
  }, [searchTerm, selectedCategory, sortBy]);

  return (
    <div className="nutrition-page">
      <div className="nutrition-header">
        <h2>Nutrition Library</h2>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search foods..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="filters-section">
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category.id}
              className={`filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="sort-options">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Name</option>
            <option value="protein">Highest Protein</option>
            <option value="calories">Lowest Calories</option>
          </select>
        </div>
      </div>

      <div className="foods-grid">
        {filteredAndSortedFoods.map(food => (
          <FoodCard
            key={food.id}
            food={food}
            onClick={() => onSelectFood(food)}
          />
        ))}
      </div>

      {filteredAndSortedFoods.length === 0 && (
        <div className="no-results">
          <p>No foods found matching your criteria.</p>
        </div>
      )}

      <div className="generate-plan-section">
        <button
          className="generate-plan-btn"
          onClick={onGeneratePlan}
        >
          Generate Diet Plan from Selected Foods
        </button>
      </div>
    </div>
  );
}

export default NutritionPage;