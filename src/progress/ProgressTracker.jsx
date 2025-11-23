import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import '../styles/ProgressTracker.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function ProgressTracker({ profile, entries, onAddEntry }) {
  const [date, setDate] = useState('');
  const [weight, setWeight] = useState('');

  const addEntry = () => {
    if (date && weight) {
      const newEntry = { date, weight: parseFloat(weight), id: Date.now() };
      const updated = [...entries, newEntry].sort((a, b) => new Date(a.date) - new Date(b.date));
      onAddEntry(updated);
      setDate('');
      setWeight('');
    }
  };

  const calculateBMI = () => {
    if (profile.height && profile.weight) {
      const heightM = profile.height / 100;
      return (profile.weight / (heightM * heightM)).toFixed(2);
    }
    return null;
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const chartData = {
    labels: entries.map(entry => entry.date),
    datasets: [
      {
        label: 'Weight (kg)',
        data: entries.map(entry => entry.weight),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
      },
    ],
  };

  const bmi = calculateBMI();
  const bmiCategory = bmi ? getBMICategory(bmi) : null;

  return (
    <div className="progress-tracker">
      <h3>Progress Tracker</h3>
      {bmi && (
        <div className="bmi-info">
          <p>Current BMI: {bmi} ({bmiCategory})</p>
        </div>
      )}
      <div className="add-entry">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          placeholder="Date"
        />
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder="Weight (kg)"
          step="0.1"
        />
        <button onClick={addEntry}>Add</button>
      </div>
      {entries.length > 0 && (
        <div className="chart-container">
          <Line data={chartData} />
        </div>
      )}
      <div className="entries-list">
        {entries.map(entry => (
          <div key={entry.id} className="entry">
            {entry.date}: {entry.weight} kg
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProgressTracker;