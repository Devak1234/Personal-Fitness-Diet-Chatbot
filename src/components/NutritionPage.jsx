import { useState, useMemo, useEffect } from 'react';
import FoodCard from './food/FoodCard';
import FoodDetailModal from './food/FoodDetailModal';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';
import '../styles/NutritionPage.css';

function NutritionPage({ onSelectFood, onGeneratePlan }) {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [selectedFood, setSelectedFood] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Lazy load nutrition data
    import('../data/nutritionData').then(module => {
      setFoods(module.foods);
      setLoading(false);
    });
  }, []);

  const categories = [
    { id: 'all', name: 'All Foods', emoji: '🍽️' },
    { id: 'high-protein', name: 'High Protein', emoji: '💪' },
    { id: 'low-calorie', name: 'Low Calorie', emoji: '🥗' },
    { id: 'vegetarian', name: 'Vegetarian', emoji: '🥕' },
    { id: 'vegan', name: 'Vegan', emoji: '🌱' },
    { id: 'weight-gain', name: 'Weight Gain', emoji: '📈' },
    { id: 'muscle-gain', name: 'Muscle Gain', emoji: '🏋️' }
  ];

  const filteredAndSortedFoods = useMemo(() => {
    let filtered = foods.filter(food => {
      const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' ||
        (selectedCategory === 'high-protein' && food.tags?.includes('High Protein')) ||
        (selectedCategory === 'low-calorie' && food.calories < 200) ||
        (selectedCategory === 'vegetarian' && food.tags?.includes('Veg')) ||
        (selectedCategory === 'vegan' && food.tags?.includes('Vegan')) ||
        (selectedCategory === 'weight-gain' && food.tags?.includes('Weight Gain')) ||
        (selectedCategory === 'muscle-gain' && food.tags?.includes('Muscle Gain'));

      return matchesSearch && matchesCategory;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'protein') return b.protein - a.protein;
      if (sortBy === 'calories') return a.calories - b.calories;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return filtered;
  }, [searchTerm, selectedCategory, sortBy, foods]);

  const handleFoodClick = (food) => {
    setSelectedFood(food);
    setIsModalOpen(true);
  };

  const handleAddToMeal = (foodData) => {
    // Handle adding to meal - this would integrate with meal planning
    console.log('Adding to meal:', foodData);
    setIsModalOpen(false);
  };

  const handleAskAI = (food) => {
    // Handle AI query about food
    console.log('Asking AI about:', food.name);
    setIsModalOpen(false);
  };

  const handleToggleFavorite = (food, isFavorite) => {
    // Handle favorite toggle - would integrate with favorites system
    console.log('Toggling favorite for:', food.name, isFavorite);
  };

  if (loading) {
    return <div className="nutrition-page">Loading nutrition data...</div>;
  }

  return (
    <div className="nutrition-page">
      <div className="nutrition-header">
        <div className="header-content">
          <h1>🥗 Nutrition Library</h1>
          <p className="header-subtitle">Discover nutritious foods and build healthy meal plans</p>
        </div>
        <div className="header-stats">
          <Badge variant="secondary">{filteredAndSortedFoods.length} foods</Badge>
        </div>
      </div>

      <Card title="🔍 Search & Filter" subtitle="Find the perfect foods for your goals">
        <div className="search-section">
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search foods by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="filters-section">
          <div className="category-filters">
            <h4>Filter by Category:</h4>
            <div className="filter-buttons">
              {categories.map(category => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'primary' : 'outline'}
                  size="small"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.emoji} {category.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="sort-section">
            <h4>Sort Options:</h4>
            <div className="sort-buttons">
              <Button
                variant={sortBy === 'name' ? 'primary' : 'outline'}
                size="small"
                onClick={() => setSortBy('name')}
              >
                📝 Name
              </Button>
              <Button
                variant={sortBy === 'protein' ? 'primary' : 'outline'}
                size="small"
                onClick={() => setSortBy('protein')}
              >
                💪 Highest Protein
              </Button>
              <Button
                variant={sortBy === 'calories' ? 'primary' : 'outline'}
                size="small"
                onClick={() => setSortBy('calories')}
              >
                🔥 Lowest Calories
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="foods-section">
        <div className="section-header">
          <h2>🍎 Available Foods</h2>
          <div className="results-count">
            {filteredAndSortedFoods.length} result{filteredAndSortedFoods.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="foods-grid">
          {filteredAndSortedFoods.map(food => (
            <FoodCard
              key={food.id}
              food={food}
              onClick={() => handleFoodClick(food)}
              onAddToToday={() => handleAddToMeal(food)}
            />
          ))}
        </div>

        {filteredAndSortedFoods.length === 0 && (
          <Card>
            <div className="no-results">
              <h3>🥺 No foods found</h3>
              <p>Try adjusting your search terms or filters to find more options.</p>
              <Button onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }} variant="outline">
                Clear Filters
              </Button>
            </div>
          </Card>
        )}
      </div>

      <FoodDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        food={selectedFood}
        onAddToMeal={handleAddToMeal}
        onAskAI={handleAskAI}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

export default NutritionPage;