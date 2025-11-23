export const plans = [
  {
    id: 1,
    name: "High-Calorie Balanced Gain Plan",
    goalType: "gain",
    type: "diet",
    level: "beginner",
    vegetarian: false,
    details: {
      breakfast: "Oats with milk, banana, and nuts (400 cal)",
      midMorningSnack: "Apple and cheese (200 cal)",
      lunch: "Rice, chicken curry, vegetables (600 cal)",
      eveningSnack: "Banana shake with peanut butter (300 cal)",
      dinner: "Chapati, paneer butter masala, curd (500 cal)"
    }
  },
  {
    id: 2,
    name: "Vegetarian Weight Gain Plan",
    goalType: "gain",
    type: "diet",
    level: "beginner",
    vegetarian: true,
    details: {
      breakfast: "Poha with peanuts and banana (350 cal)",
      midMorningSnack: "Banana and almonds (250 cal)",
      lunch: "Rice, dal, paneer sabzi (550 cal)",
      eveningSnack: "Sweet potato and curd (300 cal)",
      dinner: "Chapati, mixed vegetable curry, curd (450 cal)"
    }
  },
  {
    id: 3,
    name: "Calorie-Controlled Loss Plan",
    goalType: "loss",
    type: "diet",
    level: "intermediate",
    vegetarian: false,
    details: {
      breakfast: "Green tea, boiled egg, whole wheat toast (250 cal)",
      midMorningSnack: "Apple (80 cal)",
      lunch: "Grilled chicken salad, brown rice (400 cal)",
      eveningSnack: "Carrot sticks (50 cal)",
      dinner: "Fish, steamed vegetables (350 cal)"
    }
  },
  {
    id: 4,
    name: "Vegan Weight Loss Plan",
    goalType: "loss",
    type: "diet",
    level: "intermediate",
    vegetarian: true,
    details: {
      breakfast: "Oatmeal with berries (200 cal)",
      midMorningSnack: "Orange (60 cal)",
      lunch: "Quinoa salad with tofu (350 cal)",
      eveningSnack: "Cucumber slices (30 cal)",
      dinner: "Lentil soup, mixed greens (300 cal)"
    }
  },
  {
    id: 5,
    name: "Strength Training + Diet Combo",
    goalType: "strength",
    type: "combo",
    level: "intermediate",
    vegetarian: false,
    details: {
      diet: {
        breakfast: "Eggs, whole grain toast, avocado (400 cal)",
        midMorningSnack: "Greek yogurt with nuts (250 cal)",
        lunch: "Chicken breast, sweet potato, broccoli (500 cal)",
        eveningSnack: "Protein shake (200 cal)",
        dinner: "Salmon, quinoa, asparagus (450 cal)"
      },
      workout: {
        monday: "Chest: Push-ups 3x10, Bench press 3x8",
        tuesday: "Back: Pull-ups 3x8, Rows 3x10",
        wednesday: "Rest or light cardio",
        thursday: "Shoulders: Overhead press 3x8, Lateral raises 3x12",
        friday: "Legs: Squats 3x10, Lunges 3x10 each leg",
        saturday: "Full body: Burpees 3x10, Planks 3x30s"
      }
    }
  },
  {
    id: 6,
    name: "Beginner Weekly Workout Plan",
    goalType: "strength",
    type: "workout",
    level: "beginner",
    vegetarian: null,
    details: {
      monday: "Push-ups 2x8, Squats 2x10",
      tuesday: "Rest",
      wednesday: "Plank 2x20s, Lunges 2x8 each leg",
      thursday: "Rest",
      friday: "Jumping jacks 2x30, Mountain climbers 2x15",
      saturday: "Full body: Burpees 2x6, Squats 2x10"
    }
  }
];