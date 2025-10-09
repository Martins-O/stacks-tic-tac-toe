import { StacksGamesList } from "@/components/stacks-wrapper";
import { getAllGames, type Game } from "@/lib/contract";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  let games: Game[] = [];

  try {
    games = await getAllGames();
  } catch (error) {
    console.error('Failed to load games:', error);
    // Games will remain as empty array
  }

  return (
    <section className="flex flex-col items-center py-20">
      <div className="text-center mb-20">
        <h1 className="text-4xl font-bold">Tic Tac Toe 🎲</h1>
        <span className="text-sm text-gray-500 mb-6 block">
          Play 1v1 Tic Tac Toe on the Stacks blockchain
        </span>

        {/* Quick Action Buttons */}
        <div className="flex gap-4 justify-center mt-6">
          <Link
            href="/computer"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            🤖 Play vs Computer
          </Link>
          <Link
            href="/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            ⚡ Create Blockchain Game
          </Link>
        </div>
      </div>

      <StacksGamesList games={games} />
    </section>
  );
}
