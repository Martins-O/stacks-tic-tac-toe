import { STACKS_TESTNET } from "@stacks/network";
import {
  BooleanCV,
  cvToValue,
  fetchCallReadOnlyFunction,
  ListCV,
  OptionalCV,
  PrincipalCV,
  TupleCV,
  uintCV,
  UIntCV,
} from "@stacks/transactions";

const CONTRACT_ADDRESS = "ST3P49R8XXQWG69S66MZASYPTTGNDKK0WW32RRJDN";
const CONTRACT_NAME = "tic-tac-toe";

type GameCV = {
  "player-one": PrincipalCV;
  "player-two": OptionalCV<PrincipalCV>;
  "is-player-one-turn": BooleanCV;
  "bet-amount": UIntCV;
  board: ListCV<UIntCV>;
  winner: OptionalCV<PrincipalCV>;
  "is-draw": BooleanCV;
};

export type Game = {
  id: number;
  "player-one": string;
  "player-two": string | null;
  "is-player-one-turn": boolean;
  "bet-amount": number;
  board: number[];
  winner: string | null;
  "is-draw": boolean;
};

export enum Move {
  EMPTY = 0,
  X = 1,
  O = 2,
}

export const EMPTY_BOARD = [
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
  Move.EMPTY,
];

// Rate limiting helper
function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getAllGames() {
  try {
    // Fetch the latest-game-id from the contract
    const latestGameIdCV = await fetchCallReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-latest-game-id",
      functionArgs: [],
      senderAddress: CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    });

    // Check if the response is valid
    if (!latestGameIdCV || typeof latestGameIdCV !== 'object' || !('type' in latestGameIdCV)) {
      console.error('Invalid response from contract:', latestGameIdCV);
      return [];
    }

    const typedCV = latestGameIdCV as UIntCV;

    // Convert the uintCV to a JS/TS number type
    const latestGameId = parseInt(typedCV.value.toString());

    if (latestGameId === 0) {
      return [];
    }

    // Limit to recent games to avoid rate limits and improve performance
    const maxGames = 20;
    const startIndex = Math.max(0, latestGameId - maxGames);
    const games: Game[] = [];

    console.log(`📋 Fetching ${Math.min(latestGameId - startIndex, maxGames)} most recent games...`);

    // Fetch games with rate limiting - 200ms delay between requests
    for (let i = startIndex; i < latestGameId; i++) {
      try {
        const game = await getGame(i);
        if (game) {
          games.push(game);
        }

        // Add delay to prevent rate limiting (max 5 requests per second)
        if (i < latestGameId - 1) {
          await delay(200);
        }
      } catch (error) {
        console.error(`Failed to fetch game ${i}:`, error);
        // Continue with other games instead of failing completely
      }
    }

    return games.reverse(); // Show newest games first
  } catch (error) {
    console.error('Error fetching games:', error);
    return [];
  }
}

export async function getGame(gameId: number) {
  try {
    // Use the get-game read only function to fetch the game details for the given gameId
    const gameDetails = await fetchCallReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-game",
      functionArgs: [uintCV(gameId)],
      senderAddress: CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    });

    // Check if the response is valid
    if (!gameDetails || typeof gameDetails !== 'object' || !('type' in gameDetails)) {
      console.error('Invalid response from getGame:', gameDetails);
      return null;
    }

    const responseCV = gameDetails as OptionalCV<TupleCV<GameCV>>;

    // If we get back a none, then the game does not exist and we return null
    if (responseCV.type === "none") {
      return null;
    }

    // If we get back a value that is not a tuple, something went wrong and we return null
    if (responseCV.value.type !== "tuple") {
      return null;
    }

    // If we got back a GameCV tuple, we can convert it to a Game object
    const gameCV = responseCV.value.value;

    const game: Game = {
      id: gameId,
      "player-one": gameCV["player-one"].value,
      "player-two":
        gameCV["player-two"].type === "some"
          ? gameCV["player-two"].value.value
          : null,
      "is-player-one-turn": cvToValue(gameCV["is-player-one-turn"]),
      "bet-amount": parseInt(gameCV["bet-amount"].value.toString()),
      board: gameCV["board"].value.map((cell) => parseInt(cell.value.toString())),
      winner:
        gameCV["winner"].type === "some" ? gameCV["winner"].value.value : null,
      "is-draw": gameCV["is-draw"] && gameCV["is-draw"].type ? cvToValue(gameCV["is-draw"]) : false,
    };

    return game;
  } catch (error) {
    console.error('Error fetching game:', error);
    return null;
  }
}

export async function createNewGame(
  betAmount: number,
  moveIndex: number,
  move: Move
) {
  const txOptions = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "create-game",
    functionArgs: [uintCV(betAmount), uintCV(moveIndex), uintCV(move)],
  };

  return txOptions;
}

export async function joinGame(gameId: number, moveIndex: number, move: Move) {
  const txOptions = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "join-game",
    functionArgs: [uintCV(gameId), uintCV(moveIndex), uintCV(move)],
  };

  return txOptions;
}

export async function play(gameId: number, moveIndex: number, move: Move) {
  const txOptions = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "play",
    functionArgs: [uintCV(gameId), uintCV(moveIndex), uintCV(move)],
  };

  return txOptions;
}
