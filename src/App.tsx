import { PriceLadder } from "./components/PriceLadder";
import { useMockFeed } from "./hooks/useMockFeed";
import {
  DEFAULT_INSTRUMENT,
  seedLadder,
  useLadderStore,
} from "./store/ladderStore";

useLadderStore
  .getState()
  .reset(DEFAULT_INSTRUMENT, seedLadder(DEFAULT_INSTRUMENT, 4123.0, 20));

function App() {

  useMockFeed();

  return (
    <div className="flex min-h-screen items-start justify-center bg-term-bg p-8">
      <PriceLadder />
    </div>
  );
}

export default App;
