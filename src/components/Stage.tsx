import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Board from './Board';
import PieceTile from './PieceTile';
import { useGame } from '../GameContext';
import { Circle, clearance, computeStage, LOOSE_SCALE, Point, settle } from '../looseLayout';
import { boundingSize, rotateCells } from '../pieceGeometry';
import { useDragPiece } from '../hooks/useDragPiece';

// The whole play area: the board plus the open space tiles rest in. Every tile
// stays mounted here for the entire puzzle, so all movement can be animated.
const Stage: React.FC = () => {
  const { state } = useGame();
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(
    () => computeStage(state.pieces.map(p => p.piece), size.width, size.height),
    // Tiles only change identity with the puzzle; moving one must not re-scatter the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.gameKey, size.width, size.height]
  );
  const { cell, boardLeft, boardTop } = layout;

  // Loose positions are stored in cells from the board's top centre, so they
  // survive a resize; settling again here keeps them apart if space shrinks.
  const looseCircles = useMemo(() => {
    const circles = new Map<string, Circle>();
    state.pieces.forEach(({ piece, location }) => {
      if (location.kind !== 'loose') return;
      const r = clearance(piece, cell);
      const wanted: Point = location.at
        ? { x: layout.width / 2 + location.at.x * cell, y: boardTop + location.at.y * cell }
        : layout.homes.get(piece.id) ?? { x: 0, y: 0 };
      circles.set(piece.id, { ...settle({ ...wanted, r }, [...circles.values()], layout), r });
    });
    return circles;
  }, [state.pieces, layout, cell, boardTop]);

  const { drag, target, handlers } = useDragPiece({ stageRef, layout, looseCircles });

  const ready = size.width > 0;
  const finished = state.status === 'finished';

  return (
    <div ref={stageRef} className={`stage ${state.buzzing ? 'buzz' : ''}`}>
      {ready && (
        <div className="stage-inner" style={{ height: layout.height, '--cell': `${cell}px` } as React.CSSProperties}>
          <Board key={state.gameKey} left={boardLeft} top={boardTop} target={target} />

          {state.pieces.map((pieceState, i) => {
            const { piece, rotation, location } = pieceState;
            const dragging = drag?.pieceId === piece.id;

            let center: Point = looseCircles.get(piece.id) ?? { x: 0, y: 0 };
            if (dragging) {
              center = drag.center;
            } else if (location.kind === 'board') {
              const { rows, cols } = boundingSize(rotateCells(piece.cells, rotation));
              center = {
                x: boardLeft + (location.pos[1] + cols / 2) * cell,
                y: boardTop + (location.pos[0] + rows / 2) * cell,
              };
            }

            const loose = location.kind === 'loose';
            return (
              <PieceTile
                key={piece.id}
                pieceState={pieceState}
                index={i}
                center={center}
                scale={dragging ? 1.04 : loose ? LOOSE_SCALE : 1}
                dragging={dragging}
                finished={finished}
                handlers={handlers(piece.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Stage;
