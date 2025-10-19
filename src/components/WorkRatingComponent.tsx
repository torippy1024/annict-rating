import React, { useState, useEffect, useCallback } from 'react';
import { WorkData, getStoredRatings, saveRating } from '../utils/storage';

interface WorkRatingProps {
  workId: string;
  initialData: WorkData;
}

const WorkRatingComponent: React.FC<WorkRatingProps> = ({ workId, initialData }) => {
  const [score, setScore] = useState<number | ''>(initialData.score ?? '');
  const [text, setText] = useState<string>(initialData.text ?? '');

  const updateRating = useCallback(
    async (newScore: number | null, newText: string) => {
      const dataToSave: WorkData = {
        score: newScore,
        text: newText,
      };
      const latestRatings = await getStoredRatings();
      await saveRating(workId, dataToSave, latestRatings);
      // console.log(`Annict Data Saved for ${workId}:`, dataToSave);
    },
    [workId]
  );

  useEffect(() => {
    let scoreToSave: number | null = null;
    const currentScore = String(score).trim();

    if (currentScore !== '') {
      const num = Number(currentScore);
      if (!isNaN(num) && num >= 0 && num <= 100) {
        scoreToSave = num;
      }
    }

    // スコアまたはテキストが変更されたら保存
    updateRating(scoreToSave, text);
  }, [score, text, updateRating]);

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();
    if (value === '') {
      setScore('');
    } else {
      const num = Number(value);
      // 入力値が範囲外の場合はUIをクリアせず、状態更新をスキップ（または無視）する
      if (!isNaN(num) && num >= 0 && num <= 100) {
        setScore(num);
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  return (
    <div className="annict-custom-rating-container p-2 border-t border-b border-dashed border-gray-300 my-2">
      <div className="flex items-center mb-2">
        <label className="text-xs font-bold mr-2 text-gray-600">
          My Score:
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={score}
          onChange={handleScoreChange}
          className="w-12 p-1 text-center border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="?"
        />
        <span className="text-xs text-gray-600 ml-0.5">/100</span>
      </div>
      <div className='text-xs'>
        <textarea
          rows={2}
          value={text}
          onChange={handleTextChange}
          placeholder="この作品のメモや感想を入力..."
          className="w-full textarea p-1 resize-y"
        />
      </div>
    </div>
  );
};

export default WorkRatingComponent;