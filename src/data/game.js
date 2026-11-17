export const TASK_ID = 'market';

export const NODES = [
  { id: 'bank', label: 'Budget Bank', icon: '🏦', c: ['#ffe27a', '#ffc93c', '#e8ae1c'], pos: 'left-[15%] top-[74%]', pt: '15,74' },
  { id: 'market', label: 'Needs & Wants Market', icon: '🛒', c: ['#ff7aa0', '#f04a78', '#d63662'], pos: 'left-[36%] top-[59%]', pt: '36,59', playable: true },
  { id: 'dorm', label: 'Dorm Supply', icon: '⚠️', c: ['#ffa65c', '#f27d2c', '#d9621a'], pos: 'left-[29%] top-[26%]', pt: '29,26' },
  { id: 'lane', label: 'Little Lane', icon: '🏘️', c: ['#b79cf0', '#8f6fe0', '#7556c8'], pos: 'left-[58%] top-[31%]', pt: '58,31' },
  { id: 'food', label: 'Prism Food', icon: '🍜', c: ['#4fd9c7', '#20bfa9', '#12a08c'], pos: 'left-[76%] top-[56%]', pt: '76,56' },
  { id: 'saving', label: 'Saving Tank', icon: '📍', c: ['#7be08a', '#3fbf5f', '#2da34a'], pos: 'left-[57%] top-[81%]', pt: '57,81' },
];

export const AVATARS = [
  { id: 'boy', label: 'School Boy' },
  { id: 'girl', label: 'School Girl' },
];

export const CUTSCENE = {
  lesson: 'Lesson 1: Budget Bank',
  place: 'Financial District',
  speaker: 'Ms. Cent',
  lines: [
    'This is Savvy Bank! Before you spend a single coin, let us plan where your money goes.',
    'Every peso gets a job: first the things you need, then the things you want.',
    'Ready to build your first budget?',
  ],
};

export const ITEMS = [
  { id: 1, name: 'Rice', answer: 'need', why: 'Rice is food. You need it to stay healthy and work.' },
  { id: 2, name: 'Soda', answer: 'want', why: 'Soda is a treat. Water keeps you going just as well.' },
  { id: 3, name: 'Soap', answer: 'need', why: 'Soap keeps you clean and healthy.' },
  { id: 4, name: 'Sneakers', answer: 'want', why: 'If your old pair still works, new sneakers are a want.' },
  { id: 5, name: 'Milk', answer: 'need', why: 'Milk gives you nutrition you need every day.' },
  { id: 6, name: 'Chips', answer: 'want', why: 'Chips are a snack. Nice to have, but not needed.' },
  { id: 7, name: 'Toothpaste', answer: 'need', why: 'Brushing protects your teeth, so it is a need.' },
  { id: 8, name: 'Candy', answer: 'want', why: 'Candy is a sweet treat, so it is a want.' },
];

export const BUCKETS = [
  { id: 'need', label: 'NEED', hint: 'Helps you live and work', cls: 'bg-[#14b8a0]' },
  { id: 'want', label: 'WANT', hint: 'Nice to have', cls: 'bg-[#ff4d6d]' },
];

export const TINTS = ['bg-[#fdebd2]', 'bg-[#d9d4fb]', 'bg-[#8de3d6]', 'bg-[#f8b269]'];
