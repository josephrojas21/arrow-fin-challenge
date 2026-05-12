import { PriceLadder } from "./components/PriceLadder";
import { useMockFeed } from "./hooks/useMockFeed";
import {
  DEFAULT_INSTRUMENT,
  seedLadder,
  useLadderStore,
} from "./store/ladderStore";

// Seed the book ONCE at module load, before React mounts. Avoids the
// flicker that a StrictMode-double-invoked useEffect would cause, and
// guarantees the feed has levels to mutate from tick #1.
useLadderStore
  .getState()
  .reset(DEFAULT_INSTRUMENT, seedLadder(DEFAULT_INSTRUMENT, 4123.0, 20));

function App() {
  // Mock WS feed runs for the lifetime of the component. The hook is
  // StrictMode-safe (see useMockFeed.ts for the start/stop guards).
  useMockFeed();

  return (
    <div className="flex min-h-screen items-start justify-center bg-term-bg p-8">
      <PriceLadder />
    </div>
  );
}

export default App;
