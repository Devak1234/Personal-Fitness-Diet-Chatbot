export async function getFitnessResponse(messages, profile) {
  // Get the latest user message
  const latestMessage = messages[messages.length - 1];
  if (latestMessage.sender !== 'user') return 'Invalid message';

  // Check if profile is complete
  const requiredFields = ['name', 'age', 'gender', 'height', 'weight', 'goal', 'activityLevel', 'dietType'];
  const missing = requiredFields.filter(field => !profile[field]);
  if (missing.length > 0) {
    return `Please complete your profile. Missing: ${missing.join(', ')}. Fill in the details in the Profile section.`;
  }

  // Calculate BMR and daily calories
  const calculateBMR = () => {
    const { gender, weight, height, age } = profile;
    if (gender === 'Male') {
      return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
  };

  const activityFactors = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Heavy: 1.725
  };

  const bmr = calculateBMR();
  const tdee = bmr * activityFactors[profile.activityLevel];
  let dailyCalories;
  if (profile.goal === 'Weight Loss') {
    dailyCalories = tdee - 500;
  } else if (profile.goal === 'Weight Gain') {
    dailyCalories = tdee + 500;
  } else {
    dailyCalories = tdee;
  }

  // System prompt
  const systemPrompt = `You are a professional fitness and diet coach for Indian students and young adults. You create clear, realistic diet and workout plans.

Always use simple English.
Use Indian-friendly foods like rice, chapati, dal, vegetables, fruits, paneer, eggs, chicken, curd, nuts, etc.
There are three main goal types: weight gain, weight loss, and strength training / muscle gain.
When the user asks for a plan, generate multiple options and clearly label them:
- Plan A: (short name)
- Plan B: (short name)
- Plan C: (short name)
For diet plans, always structure like this:
- Breakfast:
- Mid-morning snack:
- Lunch:
- Evening snack:
- Dinner:
For workout plans, always structure like this for Monday to Saturday:
- Monday:
- Tuesday:
- Wednesday:
- Thursday:
- Friday:
- Saturday:
Also clearly state whether it is:
- Weight gain plan
- Weight loss plan
- Strength training plan
Use the user profile (age, gender, weight, height, goal, activity level, diet type) to adjust your advice.
If profile information is missing, ask short follow-up questions.
Never give extreme or unsafe advice.
If the user mentions serious health conditions (heart issues, diabetes, etc.), tell them to consult a doctor.
Always end with:
"Note: This is general guidance, not medical advice. Please consult a doctor or dietitian for personalised plans."`;

  // Build payload
  const payload = {
    model: 'gpt-3.5-turbo', // Example, replace with actual model
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Profile: ${JSON.stringify(profile)}\nCalculated TDEE: ${tdee.toFixed(0)} calories, Suggested daily: ${dailyCalories.toFixed(0)} calories\nUser: ${latestMessage.text}` }
    ],
    max_tokens: 500
  };

  // TODO: Replace this mock with real AI API call
  // Example: const response = await fetch('https://api.openai.com/v1/chat/completions', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}` // Set API key in environment variables
  //   },
  //   body: JSON.stringify(payload)
  // });
  // const data = await response.json();
  // return data.choices[0].message.content;

  // Personalized mock response
  let response = `Hello ${profile.name}! `;
  const avoidAllergens = profile.allergies ? profile.allergies.split(',').map(a => a.trim().toLowerCase()) : [];
  const hasNuts = avoidAllergens.includes('nuts');

  if (latestMessage.text.toLowerCase().includes('diet plan') || latestMessage.text.toLowerCase().includes('weight gain') || latestMessage.text.toLowerCase().includes('weight loss')) {
    const goal = profile.goal === 'Weight Gain' ? 'Weight gain plan' : profile.goal === 'Weight Loss' ? 'Weight loss plan' : 'Strength training plan';
    response += `Here are three ${goal} options:\n\n`;
    response += `- Plan A: High-Calorie Balanced Gain Plan\n- Breakfast: Oats with banana${hasNuts ? '' : ' and nuts'} (~300 cal)\n- Mid-morning snack: Apple\n- Lunch: Brown rice, dal, mixed vegetables\n- Evening snack: Curd with fruits\n- Dinner: Chapati with vegetable curry\n\n`;
    response += `- Plan B: Calorie-Controlled Loss Plan\n- Breakfast: Green tea, boiled egg, whole wheat toast (~250 cal)\n- Mid-morning snack: Apple\n- Lunch: Grilled chicken salad, brown rice (~400 cal)\n- Evening snack: Carrot sticks\n- Dinner: Fish, steamed vegetables (~350 cal)\n\n`;
    response += `- Plan C: Vegetarian Balanced Plan\n- Breakfast: Poha with peanuts and banana (~350 cal)\n- Mid-morning snack: Banana and almonds\n- Lunch: Rice, dal, paneer sabzi\n- Evening snack: Sweet potato and curd\n- Dinner: Chapati, mixed vegetable curry\n\n`;
    response += `Note: This is general guidance, not medical advice. Please consult a doctor or dietitian for personalised plans.`;
  } else if (latestMessage.text.toLowerCase().includes('workout plan')) {
    response += `Here are three strength training plan options:\n\n`;
    response += `- Plan A: Beginner Full Body\n- Monday: Push-ups 2x8, Squats 2x10\n- Tuesday: Rest\n- Wednesday: Plank 2x20s, Lunges 2x8 each leg\n- Thursday: Rest\n- Friday: Jumping jacks 2x30, Mountain climbers 2x15\n- Saturday: Full body: Burpees 2x6, Squats 2x10\n\n`;
    response += `- Plan B: Intermediate Split\n- Monday: Chest/Triceps: Push-ups 3x10, Tricep dips 3x12\n- Tuesday: Back/Biceps: Pull-ups 3x8, Rows 3x10\n- Wednesday: Rest\n- Thursday: Legs: Squats 3x10, Lunges 3x10 each leg\n- Friday: Shoulders/Abs: Overhead press 3x8, Planks 3x30s\n- Saturday: Full body cardio\n\n`;
    response += `- Plan C: Advanced Strength\n- Monday: Chest: Bench press 4x8, Incline press 4x10\n- Tuesday: Back: Deadlifts 4x6, Pull-ups 4x8\n- Wednesday: Rest\n- Thursday: Legs: Squats 4x8, Leg press 4x10\n- Friday: Shoulders: Overhead press 4x8, Lateral raises 4x12\n- Saturday: Full body compound lifts\n\n`;
    response += `Note: This is general guidance, not medical advice. Please consult a doctor or dietitian for personalised plans.`;
  } else if (latestMessage.text.toLowerCase().includes('lazy') || latestMessage.text.toLowerCase().includes('motivate')) {
    response += `I understand feeling lazy sometimes! Remember, every small step counts. Start with a 5-minute walk today. You've got this! 💪\n\nNote: This is general guidance, not medical advice. Please consult a doctor or dietitian for personalised plans.`;
  } else {
    response += `How can I help you with your fitness goals today?\n\nNote: This is general guidance, not medical advice. Please consult a doctor or dietitian for personalised plans.`;
  }

  return response;
}