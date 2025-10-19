export type WorkData = {
  score: number | null;
  text: string;
};

type Ratings = {
  [workId: string]: WorkData;
};

const STORAGE_KEY = 'annict_ratings';

export async function getStoredRatings(): Promise<Ratings> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      resolve((result[STORAGE_KEY] || {}) as Ratings);
    });
  });
}

export async function saveRating(workId: string, data: WorkData, allRatings: Ratings): Promise<void> {
  const scoreEmpty = data.score === null;
  const textEmpty = data.text.trim() === '';

  if (scoreEmpty && textEmpty) {
    delete allRatings[workId];
  } else {
    allRatings[workId] = {
      score: data.score,
      text: data.text.trim(),
    };
  }
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: allRatings }, () => {
      resolve();
    });
  });
}