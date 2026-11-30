export const AVATARS = [
  { id: 'boy', label: 'Male' },
  { id: 'girl', label: 'Female' },
];

/** Prologue beats. speaker 'player' shows the name the player chose. mood: the on-screen character's face. */
export const PROLOGUE = [
  { place: 'street', banner: 'Brightville Bus Stop', speaker: 'player', prop: null, mood: 'excited',
    text: 'So this is Brightville! One bag, a new job, and a fresh start. My room should be right here.' },
  { place: 'room', banner: 'Scene 2: Your New Room', speaker: 'Ate Bea', prop: 'map', mood: 'smile',
    text: "Welcome to Brightville! I'm Ate Bea, your neighbor. This is the Town Map. Most buildings are padlocked for now." },
  { place: 'room', banner: 'Scene 2: Your New Room', speaker: 'Ate Bea', prop: 'money', mood: 'happy',
    text: "Here's ₱500, an advance from your new job. Make it last until payday." },
  { place: 'room', banner: 'Scene 2: Your New Room', speaker: 'Ate Bea', prop: 'phone', mood: 'worried',
    text: "Your phone just buzzed! It's from an unknown number. Ignore that for now, we'll talk about it later." },
  { place: 'room', banner: 'Scene 2: Your New Room', speaker: 'Ate Bea', prop: 'goal', mood: 'serious',
    text: "Here's your goal: survive the month, build your savings, and don't get scammed." },
];

export const GOALS = ['Survive the month', 'Build your savings', "Don't get scammed"];
