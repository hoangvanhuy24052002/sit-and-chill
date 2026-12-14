/**
 * Stock photos used outside the menu (free licence, credited in
 * public/menu/CREDITS.md). Set to null to fall back to the illustrations.
 * The owner can replace the file with a real shop photo at the same path.
 */
export interface PhotoCredit {
  src: string;
  width: number;
  height: number;
  photographer: string;
  site: 'Unsplash' | 'Pexels';
  url: string;
}

export const HERO_PHOTO: PhotoCredit | null = {
  src: '/photos/hero.webp',
  width: 880,
  height: 1100,
  photographer: "NAM CZ",
  site: 'Unsplash',
  url: 'https://unsplash.com/photos/a-glass-of-water-and-a-cup-of-coffee-on-a-table-RFKpgayllWQ?utm_source=sit-and-chill&utm_medium=referral',
};
