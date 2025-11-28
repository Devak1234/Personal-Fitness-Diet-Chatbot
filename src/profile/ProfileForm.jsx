import { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import '../styles/ProfileForm.css';

function ProfileForm({ profile, onProfileChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    ...profile,
    allergies: profile.allergies || '',
    workSchedule: profile.workSchedule || '',
    preferredWorkoutTime: profile.preferredWorkoutTime || 'Flexible',
    equipmentAvailable: profile.equipmentAvailable || [],
    medicalConditions: profile.medicalConditions || ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required field validation
    const requiredFields = ['name', 'age', 'gender', 'height', 'weight', 'goal', 'activityLevel', 'dietType'];
    requiredFields.forEach(field => {
      if (!formData[field] || formData[field].toString().trim() === '') {
        newErrors[field] = 'This field is required';
      }
    });

    // Numeric validations
    if (formData.age && (formData.age < 10 || formData.age > 120)) {
      newErrors.age = 'Age must be between 10 and 120 years';
    }

    if (formData.height && (formData.height < 50 || formData.height > 250)) {
      newErrors.height = 'Height must be between 50 and 250 cm';
    }

    if (formData.weight && (formData.weight < 20 || formData.weight > 300)) {
      newErrors.weight = 'Weight must be between 20 and 300 kg';
    }

    // Name validation
    if (formData.name && formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateBMI = (height, weight) => {
    if (height && weight) {
      const heightM = height / 100;
      return (weight / (heightM * heightM)).toFixed(2);
    }
    return null;
  };

  const calculateBMR = (gender, age, height, weight) => {
    if (!gender || !age || !height || !weight) return null;
    // Mifflin-St Jeor Equation
    const base = gender === 'Male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;
    return Math.round(base);
  };

  const getActivityMultiplier = (activityLevel) => {
    switch (activityLevel) {
      case 'Sedentary': return 1.2;
      case 'Light': return 1.375;
      case 'Moderate': return 1.55;
      case 'Heavy': return 1.725;
      default: return 1.2;
    }
  };

  const calculateMaintenanceCalories = (bmr, activityLevel) => {
    if (!bmr) return null;
    const multiplier = getActivityMultiplier(activityLevel);
    return Math.round(bmr * multiplier);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      onProfileChange(formData);
      setIsEditing(false);
      setErrors({});
    } catch (error) {
      console.error('Error saving profile:', error);
      setErrors({ submit: 'Failed to save profile. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2>👤 Fitness Profile</h2>
        <p className="profile-subtitle">Manage your personal information and fitness goals</p>
        <Button
          onClick={() => {
            setIsEditing(!isEditing);
            setErrors({});
          }}
          variant={isEditing ? "secondary" : "primary"}
        >
          {isEditing ? '❌ Cancel' : '✏️ Edit Profile'}
        </Button>
      </div>
      {isEditing ? (
        <div className="profile-edit-mode">
          {errors.submit && (
            <div className="error-message submit-error">
              {errors.submit}
            </div>
          )}

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Basic Information Card */}
              <Card title="📋 Basic Information" className="form-section-card">
                <div className="form-grid-basic">
                  <div className="form-group">
                    <label className="form-label">👤 Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`form-input ${errors.name ? 'error' : ''}`}
                      placeholder="Enter your full name"
                    />
                    {errors.name && <span className="error-text">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">🎂 Age *</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className={`form-input ${errors.age ? 'error' : ''}`}
                      placeholder="18"
                      min="10"
                      max="120"
                    />
                    {errors.age && <span className="error-text">{errors.age}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">⚧️ Gender *</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className={`form-select ${errors.gender ? 'error' : ''}`}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.gender && <span className="error-text">{errors.gender}</span>}
                  </div>
                </div>
              </Card>

              {/* Physical Metrics Card */}
              <Card title="📏 Physical Metrics" className="form-section-card">
                <div className="form-grid-basic">
                  <div className="form-group">
                    <label className="form-label">📐 Height (cm) *</label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      className={`form-input ${errors.height ? 'error' : ''}`}
                      placeholder="170"
                      min="50"
                      max="250"
                    />
                    {errors.height && <span className="error-text">{errors.height}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">⚖️ Weight (kg) *</label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      className={`form-input ${errors.weight ? 'error' : ''}`}
                      placeholder="70"
                      min="20"
                      max="300"
                      step="0.1"
                    />
                    {errors.weight && <span className="error-text">{errors.weight}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">🎯 Fitness Goal *</label>
                    <select
                      name="goal"
                      value={formData.goal}
                      onChange={handleChange}
                      className={`form-select ${errors.goal ? 'error' : ''}`}
                    >
                      <option value="">Select your goal</option>
                      <option value="Weight Gain">Weight Gain</option>
                      <option value="Weight Loss">Weight Loss</option>
                      <option value="Maintain">Maintain Weight</option>
                    </select>
                    {errors.goal && <span className="error-text">{errors.goal}</span>}
                  </div>
                </div>
              </Card>

              {/* Lifestyle Card */}
              <Card title="🏃 Lifestyle & Preferences" className="form-section-card">
                <div className="form-grid-basic">
                  <div className="form-group">
                    <label className="form-label">🏋️ Activity Level *</label>
                    <select
                      name="activityLevel"
                      value={formData.activityLevel}
                      onChange={handleChange}
                      className={`form-select ${errors.activityLevel ? 'error' : ''}`}
                    >
                      <option value="">Select activity level</option>
                      <option value="Sedentary">Sedentary (little exercise)</option>
                      <option value="Light">Light (1-3 days/week)</option>
                      <option value="Moderate">Moderate (3-5 days/week)</option>
                      <option value="Heavy">Heavy (6-7 days/week)</option>
                    </select>
                    {errors.activityLevel && <span className="error-text">{errors.activityLevel}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">🥗 Diet Type *</label>
                    <select
                      name="dietType"
                      value={formData.dietType}
                      onChange={handleChange}
                      className={`form-select ${errors.dietType ? 'error' : ''}`}
                    >
                      <option value="">Select diet type</option>
                      <option value="Veg">Vegetarian</option>
                      <option value="Non-veg">Non-Vegetarian</option>
                      <option value="Egg">Egg (includes eggs)</option>
                      <option value="Vegan">Vegan</option>
                    </select>
                    {errors.dietType && <span className="error-text">{errors.dietType}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">⏰ Preferred Workout Time</label>
                    <select
                      name="preferredWorkoutTime"
                      value={formData.preferredWorkoutTime}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                </div>
              </Card>

              {/* Health & Equipment Card */}
              <Card title="🏥 Health & Equipment" className="form-section-card">
                <div className="form-grid-basic">
                  <div className="form-group">
                    <label className="form-label">🚫 Allergies / Intolerances</label>
                    <input
                      type="text"
                      name="allergies"
                      value={formData.allergies}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g., nuts, dairy, gluten"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">🏥 Medical Conditions</label>
                    <input
                      type="text"
                      name="medicalConditions"
                      value={formData.medicalConditions}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g., diabetes, hypertension"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">💼 Work Schedule</label>
                    <select
                      name="workSchedule"
                      value={formData.workSchedule}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="">Select schedule</option>
                      <option value="Student">Student</option>
                      <option value="Job">9-5 Job</option>
                      <option value="Shift Worker">Shift Worker</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">🏋️ Available Equipment</label>
                  <div className="equipment-grid">
                    {['Bodyweight', 'Dumbbells', 'Barbell', 'Gym Machine', 'Resistance Bands', 'Kettlebell'].map(equip => (
                      <label key={equip} className="equipment-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.equipmentAvailable.includes(equip)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...formData.equipmentAvailable, equip]
                              : formData.equipmentAvailable.filter(item => item !== equip);
                            setFormData(prev => ({ ...prev, equipmentAvailable: updated }));
                          }}
                        />
                        <span className="checkmark"></span>
                        {equip}
                      </label>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            <div className="form-actions">
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="save-button"
              >
                {isSubmitting ? '💾 Saving...' : '💾 Save Profile'}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="profile-view">
          {/* Health Metrics Overview */}
          {(profile.height && profile.weight) && (
            <div className="metrics-overview">
              <Card className="metric-card bmi-card">
                <div className="metric-content">
                  <div className="metric-icon">📊</div>
                  <div className="metric-info">
                    <div className="metric-label">BMI</div>
                    <div className="metric-value">{calculateBMI(profile.height, profile.weight)}</div>
                    <Badge variant={
                      (() => {
                        const bmi = calculateBMI(profile.height, profile.weight);
                        if (bmi < 18.5) return 'warning';
                        if (bmi < 25) return 'success';
                        if (bmi < 30) return 'warning';
                        return 'danger';
                      })()
                    }>
                      {(() => {
                        const bmi = calculateBMI(profile.height, profile.weight);
                        if (bmi < 18.5) return 'Underweight';
                        if (bmi < 25) return 'Normal';
                        if (bmi < 30) return 'Overweight';
                        return 'Obese';
                      })()}
                    </Badge>
                  </div>
                </div>
              </Card>

              <Card className="metric-card calories-card">
                <div className="metric-content">
                  <div className="metric-icon">🔥</div>
                  <div className="metric-info">
                    <div className="metric-label">Daily Calories</div>
                    <div className="metric-value">
                      {(() => {
                        const bmr = calculateBMR(profile.gender, profile.age, profile.height, profile.weight);
                        return calculateMaintenanceCalories(bmr, profile.activityLevel) || 'N/A';
                      })()}
                    </div>
                    <div className="metric-unit">kcal/day</div>
                  </div>
                </div>
              </Card>

              <Card className="metric-card bmr-card">
                <div className="metric-content">
                  <div className="metric-icon">⚡</div>
                  <div className="metric-info">
                    <div className="metric-label">BMR</div>
                    <div className="metric-value">
                      {calculateBMR(profile.gender, profile.age, profile.height, profile.weight) || 'N/A'}
                    </div>
                    <div className="metric-unit">kcal/day</div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          <div className="profile-sections-grid">
            {/* Basic Information */}
            <Card title="📋 Basic Information" className="profile-section-card">
              <div className="profile-info-grid">
                <div className="info-item">
                  <span className="info-label">👤 Name:</span>
                  <span className="info-value">{profile.name || 'Not set'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🎂 Age:</span>
                  <span className="info-value">{profile.age ? `${profile.age} years` : 'Not set'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">⚧️ Gender:</span>
                  <span className="info-value">{profile.gender || 'Not set'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">📐 Height:</span>
                  <span className="info-value">{profile.height ? `${profile.height} cm` : 'Not set'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">⚖️ Weight:</span>
                  <span className="info-value">{profile.weight ? `${profile.weight} kg` : 'Not set'}</span>
                </div>
              </div>
            </Card>

            {/* Fitness Goals */}
            <Card title="🎯 Fitness Goals" className="profile-section-card">
              <div className="profile-info-grid">
                <div className="info-item">
                  <span className="info-label">🎯 Goal:</span>
                  <span className="info-value">
                    {profile.goal ? (
                      <Badge variant={
                        profile.goal === 'Weight Loss' ? 'success' :
                        profile.goal === 'Weight Gain' ? 'warning' : 'secondary'
                      }>
                        {profile.goal}
                      </Badge>
                    ) : 'Not set'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">🏋️ Activity Level:</span>
                  <span className="info-value">{profile.activityLevel || 'Not set'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🥗 Diet Type:</span>
                  <span className="info-value">
                    {profile.dietType ? (
                      <Badge variant="secondary">{profile.dietType}</Badge>
                    ) : 'Not set'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">⏰ Preferred Time:</span>
                  <span className="info-value">{profile.preferredWorkoutTime || 'Flexible'}</span>
                </div>
              </div>
            </Card>

            {/* Equipment & Preferences */}
            <Card title="🏋️ Equipment & Preferences" className="profile-section-card">
              <div className="equipment-display">
                <div className="info-item">
                  <span className="info-label">💼 Work Schedule:</span>
                  <span className="info-value">{profile.workSchedule || 'Not set'}</span>
                </div>
                <div className="equipment-list">
                  <span className="info-label">Available Equipment:</span>
                  <div className="equipment-badges">
                    {profile.equipmentAvailable?.length ? (
                      profile.equipmentAvailable.map(equip => (
                        <Badge key={equip} variant="default" size="small">
                          {equip}
                        </Badge>
                      ))
                    ) : (
                      <span className="info-value">None specified</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Health Information */}
            <Card title="🏥 Health Information" className="profile-section-card">
              <div className="profile-info-grid">
                <div className="info-item">
                  <span className="info-label">🚫 Allergies:</span>
                  <span className="info-value">{profile.allergies || 'None'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🏥 Medical Conditions:</span>
                  <span className="info-value">{profile.medicalConditions || 'None'}</span>
                </div>
              </div>
              {profile.medicalConditions && (
                <div className="health-note">
                  <Badge variant="warning" size="small">⚠️ Please consult healthcare providers</Badge>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileForm;