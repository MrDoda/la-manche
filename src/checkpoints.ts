export interface Checkpoint {
  distance: number
  title: string
  message: string
}

export const CHECKPOINTS: Checkpoint[] = [
  {
    distance: 5000,
    title: '5km - The Warmer-Upper',
    message: "You've just swum past 5,000 rubber ducks! 🦆 That's longer than the entire Central Park Loop. Only 29km of freezing water left!",
  },
  {
    distance: 10000,
    title: '10km - Double Digits!',
    message: "10km! You've officially burned off that extra croissant! 🥐 You're now a serious maritime vessel. Next stop: International waters (and glory).",
  },
  {
    distance: 15000,
    title: '15km - The "Are We There Yet?" Phase',
    message: "15km! You've crossed the width of Paris! 🥐 If this were a walk, your feet would hurt. Since it's a swim, everything hurts. Keep going!",
  },
  {
    distance: 20000,
    title: '20km - Halfway(-ish) Hero',
    message: "20km! You're in the shipping lanes now! 🚢 Avoid the virtual tankers. You've swum 400 Olympic laps. The jellyfish are impressed.",
  },
  {
    distance: 25000,
    title: '25km - The Home Stretch',
    message: "25km! You can practically smell the croissants! 🇫🇷 (Or is that just chlorine?) You've swum the length of Manhattan. New York is jealous.",
  },
   // 34km is roughly the finish
   {
    distance: 35200,
    title: 'FRANCE! 🇫🇷🍷',
    message: "ALLEZ! You've landed at Cap Gris-Nez! You are a Channel Swimmer! Go eat all the cheese. You earned it. 🧀",
  },
]
