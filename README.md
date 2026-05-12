
# Trading Ladder (DOM) — EdgeClear X Pro prototype

A vertical price ladder for a futures contract (defaults to E-mini S&P, `ESH6`). 20 levels around the mid, a mock feed pushes updates every 100–250ms, sizes flash green or red on increase/decrease, and clicking a bid or ask cell mocks a LIMIT order.

Built with Vite + React 19 + TypeScript, Zustand for state, Tailwind v4 for styling.

## Run

```bash
npm install
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`).

## Write-up

### 1. State Strategy — por qué Zustand para updates de 100ms

- **El store vive fuera de React.** El feed escribe con `useLadderStore.getState().enqueueDelta(...)` sin disparar ningún render. React solo se entera cuando el resultado de un selector suscrito cambia. Un `useState` en el contenedor re-renderizaría toda la escalera en cada tick; Context haría lo mismo a cada consumer.
- **Suscripciones granulares.** Cada `LadderRow` se suscribe a `selectLevel(priceKey)`. Si el feed toca `4123.25`, solo la row de `4123.25` se entera; las otras 19 ni reciben la notificación.
- **rAF batching + version field.** Todos los deltas pendientes se juntan en un único `setState` por frame, así el render queda capeado a 60Hz independientemente de la cadencia del feed. Y cada nivel tiene un `version: number` que se incrementa en cada cambio, de modo que el effect del flash depende solo de `[level?.version]` — no hace falta comparar bid/ask viejos contra nuevos.

### 2. Scaling the UI — 10 escaleras para 10 símbolos

El store actual es singleton. Para correr 10 ladders en paralelo:

1. **Factory de store por instrumento.** Reemplazar `create()` por un `createLadderStore(instrument)` que devuelve un vanilla store. Los `pendingQueue` y `pendingFrame` que hoy viven a nivel módulo se mueven adentro del closure de la factory — sino una sola cola serializaría las 10 escaleras.
2. **React Context para pasar el store.** Un `<LadderProvider store={...}>` por escalera, y dentro de las rows `useStore(useContext(LadderCtx), selector)`. Es el patrón que documenta Zustand: https://zustand.docs.pmnd.rs/guides/initialize-state-with-props

Si los workspaces se montan y desmontan al cambiar de tab, `useMockFeed` limpia su `setTimeout` en el unmount y el store sobrevive a nivel módulo. Al re-montarse, el feed retoma sobre el book existente sin flicker. A 10× la carga, el batcher sigue capando a 60fps pero el CPU agregado crece lineal — si llegara a doler, el próximo paso es virtualización o renderear la columna de precios en canvas.

### 3. Error Handling — detectar Data Lag / Desync

Tres señales independientes, casi todas derivables de lo que el store ya guarda:

1. **Tiempo desde el último update.** Agregar `updatedAt: number` a `PriceLevel`. Un componente de telemetría que tickea cada 500ms mide cuánto pasó desde el último cambio en top-of-book; si supera 500ms en horas líquidas, algo está mal (WS callado o productor trabado). UI: badge "STALE" en el header.
2. **Sequence numbers.** Un feed real (CME iLink, ITCH) trae un `seq` por mensaje. El store guarda el último visto y compara con el incoming. Si `incoming.seq !== last + 1` hay gap: chico → marcar stale + pedir snapshot, grande → tirar el book y resubscribir.
3. **Drift server-time vs wall-clock.** Cada mensaje puede traer timestamp del server. Manteniendo un promedio rolling de `clientReceivedAt - serverTimestamp`, si supera ~200ms y crece, estamos atrás del mercado real — independiente del gap (podés tener seq perfecto y seguir 5s atrasado).

Respuesta de UI ante STALE: dim del panel a 30% opacity, bloquear los click handlers mientras dure, y auto-reconnect con backoff exponencial (1s, 2s, 4s, cap 30s) pidiendo snapshot antes de retomar deltas. El store ya expone `tickSeq`, así que el "ticks/segundo" como base del detector ya está; el resto es un hook de ~50 líneas y un pill en el header.
