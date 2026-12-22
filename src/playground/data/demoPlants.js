export const demoPlants = [
  {
    "id": "moonleaf",
    "name": "Moonleaf",
    "rewardType": "Aether",
    "baseValue": 36,
    "growthSeconds": 60,
    "yield": 2,
    "description": "A soft silver leaf that stores the last warmth of dusk."
  },
  {
    "id": "glass-orchid",
    "name": "Glass Orchid",
    "rewardType": "Experience Wisp",
    "baseValue": 1,
    "growthSeconds": 90,
    "yield": 3,
    "description": "A translucent flower that catches pale light in its petals."
  },
  {
    "id": "sunroot",
    "name": "Sunroot",
    "rewardType": "Experience Tome",
    "baseValue": 25,
    "growthSeconds": 120,
    "yield": 1,
    "description": "A golden root cultivated near warm stones."
  },
  {
    "id": "tide-reed",
    "name": "Tide Reed",
    "rewardType": "Tempering Dust",
    "baseValue": 12,
    "growthSeconds": 75,
    "yield": 2,
    "description": "A sturdy coastal reed with mineral-rich fibres."
  }
]

// Artwork numbering follows the four authored crop entries in prompting.txt.
export const plantSpriteIds = Object.freeze({moonleaf: 1, 'glass-orchid': 2, sunroot: 3, 'tide-reed': 4})
