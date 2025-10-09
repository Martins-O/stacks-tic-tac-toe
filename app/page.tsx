import { StacksGamesList } from "@/components/stacks-wrapper";
import { getAllGames, type Game } from "@/lib/contract";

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
        <span className="text-sm text-gray-500">
          Play 1v1 Tic Tac Toe on the Stacks blockchain
        </span>
      </div>

      <StacksGamesList games={games} />
    </section>
  );
}
