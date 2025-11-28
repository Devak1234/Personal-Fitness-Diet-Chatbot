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
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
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
  const [notes, setNotes] = useState('');

  const addEntry = () => {
    if (date && weight) {
      const newEntry = { date, weight: parseFloat(weight), notes, id: Date.now() };
      const updated = [...entries, newEntry].sort((a, b) => new Date(a.date) - new Date(b.date));
      onAddEntry(updated);
      setDate('');
      setWeight('');
      setNotes('');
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
    labels: entries.map(entry => {
      const date = new Date(entry.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Weight (kg)',
        data: entries.map(entry => entry.weight),
        borderColor: 'var(--accent)',
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        pointBackgroundColor: 'var(--accent)',
        pointBorderColor: 'var(--panel)',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'var(--panel)',
        titleColor: 'var(--text)',
        bodyColor: 'var(--text)',
        borderColor: 'var(--muted)',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          title: function(context) {
            const entry = entries[context[0].dataIndex];
            return new Date(entry.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });
          },
          label: function(context) {
            const entry = entries[context.dataIndex];
            let label = `Weight: ${context.parsed.y} kg`;
            if (entry.notes) {
              label += `\nNotes: ${entry.notes}`;
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          color: 'var(--muted)',
          opacity: 0.3,
        },
        ticks: {
          color: 'var(--text)',
        },
      },
      y: {
        grid: {
          color: 'var(--muted)',
          opacity: 0.3,
        },
        ticks: {
          color: 'var(--text)',
          callback: function(value) {
            return value + ' kg';
          }
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
  };

  const bmi = calculateBMI();
  const bmiCategory = bmi ? getBMICategory(bmi) : null;

  const startWeight = entries.length > 0 ? entries[0].weight : null;
  const currentWeight = entries.length > 0 ? entries[entries.length - 1].weight : null;
  const targetWeight = profile.targetWeight || null; // Assume we add this to profile
  const weeksOnPlan = entries.length > 1 ? Math.ceil((new Date(entries[entries.length - 1].date) - new Date(entries[0].date)) / (7 * 24 * 60 * 60 * 1000)) : 0;

  const calculateTrend = () => {
    if (entries.length < 2) return null;
    const first = entries[0].weight;
    const last = entries[entries.length - 1].weight;
    const change = last - first;
    const weeks = weeksOnPlan;
    if (change > 0) return `Gained ${change.toFixed(1)} kg in ${weeks} weeks`;
    if (change < 0) return `Lost ${Math.abs(change).toFixed(1)} kg in ${weeks} weeks`;
    return 'Weight stable';
  };

  const trend = calculateTrend();

  const checkHealthWarnings = () => {
    const warnings = [];
    for (let i = 1; i < entries.length; i++) {
      const prev = entries[i - 1].weight;
      const curr = entries[i].weight;
      const changePercent = ((curr - prev) / prev) * 100;
      if (Math.abs(changePercent) > 2) {
        const type = changePercent > 2 ? 'gain' : 'loss';
        warnings.push({
          type: changePercent > 2 ? 'danger' : 'warning',
          message: `Rapid weight ${type} detected (${changePercent.toFixed(1)}% in one week). Please consult a doctor.`
        });
      }
    }
    return warnings;
  };

  const healthWarnings = checkHealthWarnings();

  const exportCSV = () => {
    const headers = [
      'Date',
      'Weight (kg)',
      'BMI',
      'BMI Category',
      'Weight Change (kg)',
      'Weight Change (%)',
      'Days Since Start',
      'Notes'
    ];

    const csvRows = [headers.join(',')];

    entries.forEach((entry, index) => {
      const entryDate = new Date(entry.date);
      const startDate = new Date(entries[0].date);
      const daysSinceStart = Math.floor((entryDate - startDate) / (1000 * 60 * 60 * 24));

      // Calculate BMI for this entry if we have height data
      const bmi = profile.height ? (entry.weight / Math.pow(profile.height / 100, 2)).toFixed(2) : 'N/A';
      const bmiCategory = bmi !== 'N/A' ? getBMICategory(parseFloat(bmi)) : 'N/A';

      // Calculate weight change from previous entry
      let weightChange = '';
      let weightChangePercent = '';
      if (index > 0) {
        const prevWeight = entries[index - 1].weight;
        weightChange = (entry.weight - prevWeight).toFixed(2);
        weightChangePercent = ((entry.weight - prevWeight) / prevWeight * 100).toFixed(2);
      }

      const row = [
        entry.date,
        entry.weight,
        bmi,
        bmiCategory,
        weightChange,
        weightChangePercent,
        daysSinceStart,
        `"${entry.notes || ''}"`
      ];

      csvRows.push(row.join(','));
    });

    // Add summary information at the end
    csvRows.push('');
    csvRows.push('"Summary Information"');
    csvRows.push(`"Total Entries","${entries.length}"`);
    csvRows.push(`"Start Weight","${startWeight || 'N/A'}"`);
    csvRows.push(`"Current Weight","${currentWeight || 'N/A'}"`);
    csvRows.push(`"Target Weight","${targetWeight || 'Not set'}"`);
    csvRows.push(`"Weeks on Plan","${weeksOnPlan}"`);
    csvRows.push(`"Trend","${trend || 'N/A'}"`);
    csvRows.push(`"Current BMI","${bmi || 'N/A'}"`);
    csvRows.push(`"BMI Category","${bmiCategory || 'N/A'}"`);

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness_progress_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="progress-tracker">
      <div className="progress-header">
        <h2>📊 Progress Tracker</h2>
        <p className="progress-subtitle">Track your fitness journey and monitor your progress over time</p>
      </div>

      {/* Key Stats Cards */}
      <div className="progress-stats-grid">
        <Card className="stat-card">
          <div className="stat-content">
            <div className="stat-icon">🏁</div>
            <div className="stat-info">
              <div className="stat-label">Start Weight</div>
              <div className="stat-value">{startWeight ? `${startWeight} kg` : 'N/A'}</div>
            </div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-content">
            <div className="stat-icon">📍</div>
            <div className="stat-info">
              <div className="stat-label">Current Weight</div>
              <div className="stat-value">{currentWeight ? `${currentWeight} kg` : 'N/A'}</div>
            </div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-content">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <div className="stat-label">Target Weight</div>
              <div className="stat-value">{targetWeight ? `${targetWeight} kg` : 'Not set'}</div>
            </div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-content">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-label">Weeks on Plan</div>
              <div className="stat-value">{weeksOnPlan}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* BMI and Health Info */}
      {bmi && (
        <Card title="🏋️ Body Metrics" className="bmi-card">
          <div className="bmi-content">
            <div className="bmi-stat">
              <span className="bmi-label">Current BMI:</span>
              <span className="bmi-value">{bmi}</span>
              <Badge variant={
                bmiCategory === 'Normal' ? 'success' :
                bmiCategory === 'Underweight' || bmiCategory === 'Overweight' ? 'warning' : 'danger'
              }>
                {bmiCategory}
              </Badge>
            </div>
          </div>
        </Card>
      )}

      {/* Trend Summary */}
      {trend && (
        <Card title="📈 Progress Trend" className="trend-card">
          <div className="trend-content">
            <p className="trend-text">{trend}</p>
            {entries.length >= 2 && (
              <div className="trend-details">
                <Badge variant="secondary">
                  {entries.length} entries logged
                </Badge>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Health Warnings */}
      {healthWarnings.length > 0 && (
        <Card title="⚠️ Health Alerts" className="warnings-card">
          <div className="warnings-list">
            {healthWarnings.map((warning, index) => (
              <div key={index} className={`warning-item ${warning.type}`}>
                <p>{warning.message}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Add New Entry */}
      <Card title="➕ Add Progress Entry" className="add-entry-card">
        <div className="add-entry-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">📅 Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">⚖️ Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70.5"
                step="0.1"
                className="form-input"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">📝 Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How do you feel today?"
              className="form-input"
            />
          </div>
          <Button onClick={addEntry} variant="primary" disabled={!date || !weight}>
            Add Entry
          </Button>
        </div>
      </Card>

      {/* Progress Chart */}
      {entries.length > 0 && (
        <Card title="📊 Weight Progress Chart" className="chart-card">
          <div className="chart-container">
            <Line data={chartData} options={chartOptions} />
          </div>
          <div className="chart-actions">
            <Button onClick={exportCSV} variant="outline">
              📥 Export CSV
            </Button>
          </div>
        </Card>
      )}

      {/* Recent Entries */}
      {entries.length > 0 && (
        <Card title="📋 Recent Entries" className="entries-card">
          <div className="entries-list">
            {entries.slice(-10).reverse().map(entry => (
              <div key={entry.id} className="entry-item">
                <div className="entry-date">
                  {new Date(entry.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
                <div className="entry-weight">
                  <strong>{entry.weight} kg</strong>
                </div>
                {entry.notes && (
                  <div className="entry-notes">
                    {entry.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
          {entries.length > 10 && (
            <div className="entries-footer">
              <p className="entries-count">Showing last 10 of {entries.length} entries</p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default ProgressTracker;