"use client";

import dynamic from "next/dynamic";

// Dynamically import components that use Stacks to avoid SSR issues
const DynamicNavbar = dynamic(() => import("./navbar").then(mod => ({ default: mod.Navbar })), {
  ssr: false,
  loading: () => (
    <nav className="flex w-full items-center justify-between gap-4 p-4 h-16 border-b border-gray-500">
      <div className="text-2xl font-bold">TicTacToe 🎲</div>
      <div className="flex items-center gap-8">
        <div className="text-gray-300">Home</div>
        <div className="text-gray-300">Create Game</div>
      </div>
      <div className="w-32 h-10 bg-gray-700 rounded-lg animate-pulse"></div>
    </nav>
  )
});

const DynamicGamesList = dynamic(() => import("./games-list").then(mod => ({ default: mod.GamesList })), {
  ssr: false,
  loading: () => <div className="text-center py-12">Loading games...</div>
});

const DynamicPlayGame = dynamic(() => import("./play-game").then(mod => ({ default: mod.PlayGame })), {
  ssr: false,
  loading: () => <div className="text-center py-12">Loading game...</div>
});

const DynamicCreateGame = dynamic(() => import("../app/create/page"), {
  ssr: false,
  loading: () => <div className="text-center py-12">Loading create game...</div>
});

export const StacksNavbar = DynamicNavbar;
export const StacksGamesList = DynamicGamesList;
export const StacksPlayGame = DynamicPlayGame;
export const StacksCreateGame = DynamicCreateGame;