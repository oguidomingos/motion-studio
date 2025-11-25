export type IconDefinition = {
  name: string;
  viewBox: number;
  paths: string[];
};

// Minimal free set of SVG paths (derived from open-source lucide-style icons)
export const ICONS: IconDefinition[] = [
  {
    name: 'Star',
    viewBox: 24,
    paths: ['M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01z'],
  },
  {
    name: 'Heart',
    viewBox: 24,
    paths: [
      'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
    ],
  },
  {
    name: 'Camera',
    viewBox: 24,
    paths: [
      'M23 7h-4l-2-3H7L5 7H1v13h22V7z',
      'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
    ],
  },
  {
    name: 'Play',
    viewBox: 24,
    paths: ['M6 4l14 8-14 8z'],
  },
  {
    name: 'Globe',
    viewBox: 24,
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
      'M2 12h20',
      'M12 2a15 15 0 0 1 0 20',
      'M12 2a15 15 0 0 0 0 20',
    ],
  },
  {
    name: 'Lightning',
    viewBox: 24,
    paths: ['M13 2L3 14h8l-2 8 10-12h-8z'],
  },
  {
    name: 'Sun',
    viewBox: 24,
    paths: [
      'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
      'M12 2v2',
      'M12 20v2',
      'm4.24-14.24 1.42-1.42',
      'm4 9.66 2 0',
      'm-2 6-1.42-1.42',
      'M4.34 19.66 2.92 21.08',
      'M4 12H2',
      'M4.34 4.34 2.92 2.92',
      'm14.34 14.32 1.42 1.42',
    ],
  },
];

export const getIconDefinition = (name: string): IconDefinition | undefined =>
  ICONS.find((icon) => icon.name === name);

export const iconNames = ICONS.map((icon) => icon.name);
