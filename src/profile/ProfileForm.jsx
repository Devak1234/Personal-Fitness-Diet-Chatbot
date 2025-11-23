import { useState } from 'react';
import '../styles/ProfileForm.css';

function ProfileForm({ profile, onProfileChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    ...profile,
    allergies: profile.allergies || '',
    workSchedule: profile.workSchedule || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic validation
    if (!formData.name || !formData.age || !formData.gender || !formData.height || !formData.weight || !formData.goal || !formData.activityLevel || !formData.dietType) {
      alert('Please fill in all required fields.');
      return;
    }
    onProfileChange(formData);
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h3>Fitness Profile</h3>
        <button onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>
      {isEditing ? (
        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name:</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Age:</label>
            <input type="number" name="age" value={formData.age} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Gender:</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Height (cm):</label>
            <input type="number" name="height" value={formData.height} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Weight (kg):</label>
            <input type="number" name="weight" value={formData.weight} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Goal:</label>
            <select name="goal" value={formData.goal} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Weight Gain">Weight Gain</option>
              <option value="Weight Loss">Weight Loss</option>
              <option value="Maintain">Maintain</option>
            </select>
          </div>
          <div className="form-group">
            <label>Activity Level:</label>
            <select name="activityLevel" value={formData.activityLevel} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Sedentary">Sedentary</option>
              <option value="Light">Light</option>
              <option value="Moderate">Moderate</option>
              <option value="Heavy">Heavy</option>
            </select>
          </div>
          <div className="form-group">
            <label>Diet Type:</label>
            <select name="dietType" value={formData.dietType} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Veg">Veg</option>
              <option value="Non-veg">Non-veg</option>
              <option value="Egg">Egg</option>
              <option value="Vegan">Vegan</option>
            </select>
          </div>
          <div className="form-group">
            <label>Allergies:</label>
            <input type="text" name="allergies" value={formData.allergies} onChange={handleChange} placeholder="e.g., nuts, dairy" />
          </div>
          <div className="form-group">
            <label>Work Schedule:</label>
            <select name="workSchedule" value={formData.workSchedule} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Student">Student</option>
              <option value="Job">Job</option>
              <option value="Shift Worker">Shift Worker</option>
            </select>
          </div>
          <button type="submit" className="save-button">Save Profile</button>
        </form>
      ) : (
        <div className="profile-view">
          <p><strong>Name:</strong> {profile.name || 'Not set'}</p>
          <p><strong>Age:</strong> {profile.age || 'Not set'}</p>
          <p><strong>Gender:</strong> {profile.gender || 'Not set'}</p>
          <p><strong>Height:</strong> {profile.height || 'Not set'} cm</p>
          <p><strong>Weight:</strong> {profile.weight || 'Not set'} kg</p>
          <p><strong>Goal:</strong> {profile.goal || 'Not set'}</p>
          <p><strong>Activity Level:</strong> {profile.activityLevel || 'Not set'}</p>
          <p><strong>Diet Type:</strong> {profile.dietType || 'Not set'}</p>
          <p><strong>Allergies:</strong> {profile.allergies || 'None'}</p>
          <p><strong>Work Schedule:</strong> {profile.workSchedule || 'Not set'}</p>
        </div>
      )}
    </div>
  );
}

export default ProfileForm;