"use client";
import React, { useState, useEffect } from "react";

// 12 unique emojis → 12 pairs = 24 cards
const cardSymbols = [
  "🍎", "🍌", "🍇", "🍉", "🍒", "🥝", 
  "🐶", "🐱", "🦊", "🐼", "⚽", "🏀"
];

type CardType = {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
};

const shuffleArray = (array: any[]) =>
  array.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);

const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<CardType[]>([]);
  const [firstCard, setFirstCard] = useState<CardType | null>(null);
  const [secondCard, setSecondCard] = useState<CardType | null>(null);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [disableClick, setDisableClick] = useState(false);

  useEffect(() => startGame(), []);

  const startGame = () => {
    let tempCards: CardType[] = [];
    cardSymbols.forEach((symbol, idx) => {
      tempCards.push({ id: idx * 2, symbol, flipped: false, matched: false });
      tempCards.push({ id: idx * 2 + 1, symbol, flipped: false, matched: false });
    });
    setCards(shuffleArray(tempCards));
    setFirstCard(null);
    setSecondCard(null);
    setMoves(0);
    setMatches(0);
    setDisableClick(false);
  };

  const handleCardClick = (card: CardType) => {
    if (disableClick || card.flipped || card.matched) return;

    setCards(cards.map(c => c.id === card.id ? { ...c, flipped: true } : c));

    if (!firstCard) setFirstCard(card);
    else if (!secondCard) {
      setSecondCard(card);
      setDisableClick(true);
      setMoves(m => m + 1);

      if (firstCard.symbol === card.symbol) {
        setCards(prev => prev.map(c => c.symbol === card.symbol ? { ...c, matched: true } : c));
        setMatches(m => m + 1);
        setTimeout(() => {
          setFirstCard(null);
          setSecondCard(null);
          setDisableClick(false);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev =>
            prev.map(c =>
              c.id === firstCard.id || c.id === card.id
                ? { ...c, flipped: false }
                : c
            )
          );
          setFirstCard(null);
          setSecondCard(null);
          setDisableClick(false);
        }, 1000);
      }
    }
  };

  // 4 rows × 6 columns = 24 cards, perfectly balanced
  const columns = 6;

  return (
    <div className="flex flex-col items-center mt-4 px-2">
      <h2 className="text-4xl font-bold mb-3 text-gray-800">Memory Game</h2>

      <div className="flex gap-4 mb-4 text-gray-700 flex-wrap justify-center">
        <div>Moves: {moves}</div>
        <div>Matches: {matches} / {cardSymbols.length}</div>
      </div>

      <div
        className="grid gap-3 sm:gap-4"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(80px, 1fr))`,
        }}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card)}
            className={`aspect-square bg-white rounded-lg shadow-md flex items-center justify-center cursor-pointer text-4xl
              ${card.flipped || card.matched ? "bg-green-100" : ""}`}
          >
            {(card.flipped || card.matched) ? card.symbol : "❓"}
          </div>
        ))}
      </div>

      <button
        onClick={startGame}
        className="mt-4 px-5 py-3 bg-blue-400 rounded shadow hover:bg-blue-500 text-white text-lg"
      >
        Restart Game
      </button>

      {matches === cardSymbols.length && (
        <div className="mt-4 text-green-600 font-bold text-xl">🎉 You won! 🎉</div>
      )}
    </div>
  );
};

export default MemoryGame;
