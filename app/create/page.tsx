"use client";

import dynamic from "next/dynamic";

const CreateGameClient = dynamic(() => import("@/components/create-game-client"), {
  ssr: false,
  loading: () => <div className="text-center py-12">Loading create game...</div>
});

export default function CreateGame() {

  return (
    <section className="flex flex-col items-center py-20">
      <div className="text-center mb-20">
        <h1 className="text-4xl font-bold">Create Game</h1>
        <span className="text-sm text-gray-500">
          Make a bet and play your first move
        </span>
      </div>

      <CreateGameClient />
    </section>
  );
}
