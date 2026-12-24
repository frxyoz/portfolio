export const interestPhotos = {
  soccer: {
    src: "/interests/pixel/soccer.webp",
    alt: "Cream and black soccer ball",
  },
  spurs: {
    src: "/interests/pixel/spurs.webp",
    alt: "Spurs cockerel on a playing card",
  },
  tactics: {
    src: "/interests/pixel/tactics.webp",
    alt: "Football tactics chalkboard",
  },
  games: {
    src: "/interests/pixel/games.webp",
    alt: "Retro handheld game console",
  },
  pokemon: {
    src: "/interests/pixel/pokemon.webp",
    alt: "Red and white Poké Ball",
  },
  records: {
    src: "/interests/pixel/records.webp",
    alt: "Vinyl record with red sparkles",
  },
  piano: {
    src: "/interests/pixel/piano.webp",
    alt: "Electronic piano keyboard",
  },
  noodles: {
    src: "/interests/pixel/noodles.webp",
    alt: "Ramen with chopsticks lifting noodles",
  },
  cooking: {
    src: "/interests/pixel/cooking.webp",
    alt: "Fried egg in a cast iron skillet",
  },
  matcha: {
    src: "/interests/pixel/matcha.webp",
    alt: "Iced matcha latte on a wooden coaster",
  },
} as const;

export type InterestPhotoId = keyof typeof interestPhotos;
