"use client";

import React from "react";
import Header from "../components/Header";
import Board from "../components/TicTacToe/Board";

const TicTacToePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-800">
      
      <Board />
    </div>
  );
};

export default TicTacToePage;
