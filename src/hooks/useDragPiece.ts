import { RefObject, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useGame } from '../GameContext';
import { nearestPlacement, rotationOf } from '../gameReducer';
import { boundingSize, cellKey, getAbsoluteCells, rotateCells } from '../pieceGeometry';
import { Circle, clearance, Point, settle, StageLayout } from '../looseLayout';
import { Pos } from '../types';

// Movement below this (in px) is treated as a tap (rotate) rather than a drag.
const TAP_THRESHOLD_PX = 6;
// How far (in cells) a tile may be from a legal spot and still snap into it.
const SNAP_REACH = 0.75;
// A turn on the board may shift the tile this far (in cells) to fit.
const TURN_REACH = 1.5;

// A small shake of the head, for a tile that can't turn.
const shake = (el: HTMLElement) => {
  el.querySelector('.piece-pop')?.animate(
    [0, -7, 6, -4, 2, 0].map(deg => ({ transform: `rotate(${deg}deg)` })),
    { duration: 320, easing: 'ease-out' }
  );
};

interface DragState {
  pieceId: string;
  pointerId: number;
  start: Point;
  grab: Point; // pointer relative to the tile's centre
  center: Point;
  moved: boolean;
}

interface DragOptions {
  stageRef: RefObject<HTMLDivElement | null>;
  layout: StageLayout;
  looseCircles: Map<string, Circle>;
}

export function useDragPiece({ stageRef, layout, looseCircles }: DragOptions) {
  const { state, dispatch } = useGame();
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const { cell, boardLeft, boardTop } = layout;

  const update = (next: DragState | null) => {
    dragRef.current = next;
    setDrag(next);
  };

  // Drop whatever is held when the puzzle ends or changes mid-drag.
  useEffect(() => {
    dragRef.current = null;
    setDrag(null);
  }, [state.gameKey, state.status]);

  const toStage = (e: ReactPointerEvent): Point => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top + stageRef.current!.scrollTop };
  };

  const find = (pieceId: string) => state.pieces.find(p => p.piece.id === pieceId);

  const boardCenter = (center: Point) => ({
    row: (center.y - boardTop) / cell,
    col: (center.x - boardLeft) / cell,
  });

  const placementFor = (d: DragState): Pos | null => {
    const held = find(d.pieceId);
    if (!held) return null;
    return nearestPlacement(state, d.pieceId, held.rotation, boardCenter(d.center), SNAP_REACH);
  };

  const turn = (pieceId: string, el: HTMLElement) => {
    const held = find(pieceId);
    if (!held) return;
    if (!state.mode.rotation) {
      shake(el);
      return;
    }
    if (held.location.kind === 'loose') {
      dispatch({ type: 'ROTATE_PIECE', pieceId });
      return;
    }
    const [row, col] = held.location.pos;
    const { rows, cols } = boundingSize(rotateCells(held.piece.cells, held.rotation));
    const pos = nearestPlacement(
      state, pieceId, rotationOf(held.turns + 1), { row: row + rows / 2, col: col + cols / 2 }, TURN_REACH
    );
    if (pos) {
      dispatch({ type: 'ROTATE_PIECE', pieceId, pos });
    } else {
      shake(el); // no room
    }
  };

  const onPointerDown = (pieceId: string) => (e: ReactPointerEvent<HTMLDivElement>) => {
    if (state.status !== 'playing' || dragRef.current || e.button !== 0) return;
    const held = find(pieceId);
    if (!held) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    let center: Point;
    if (held.location.kind === 'loose') {
      center = looseCircles.get(pieceId)!;
    } else {
      const { rows, cols } = boundingSize(rotateCells(held.piece.cells, held.rotation));
      center = {
        x: boardLeft + (held.location.pos[1] + cols / 2) * cell,
        y: boardTop + (held.location.pos[0] + rows / 2) * cell,
      };
    }
    const p = toStage(e);
    update({
      pieceId,
      pointerId: e.pointerId,
      start: p,
      grab: { x: p.x - center.x, y: p.y - center.y },
      center: { x: center.x, y: center.y },
      moved: false,
    });
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const p = toStage(e);
    if (!d.moved && Math.hypot(p.x - d.start.x, p.y - d.start.y) <= TAP_THRESHOLD_PX) return;

    const center = { x: p.x - d.grab.x, y: p.y - d.grab.y };
    update({ ...d, center, moved: true });
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    update(null);

    if (!d.moved) {
      turn(d.pieceId, e.currentTarget);
      return;
    }

    const pos = placementFor(d);
    if (pos) {
      dispatch({ type: 'MOVE_PIECE', pieceId: d.pieceId, location: { kind: 'board', pos } });
      return;
    }

    // Anywhere else, the tile rests where it was let go, or as near as there's room.
    const others = [...looseCircles].filter(([id]) => id !== d.pieceId).map(([, circle]) => circle);
    const spot = settle({ ...d.center, r: clearance(find(d.pieceId)!.piece, cell) }, others, layout);
    dispatch({
      type: 'MOVE_PIECE',
      pieceId: d.pieceId,
      location: { kind: 'loose', at: { x: (spot.x - layout.width / 2) / cell, y: (spot.y - boardTop) / cell } },
    });
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    update(null);
  };

  const active = drag?.moved ? drag : null;

  // Board cells the held tile would land on if released now.
  const target = new Set<string>();
  if (active) {
    const pos = placementFor(active);
    const held = find(active.pieceId);
    if (pos && held) {
      getAbsoluteCells(held.piece, held.rotation, pos).forEach(c => target.add(cellKey(c.row, c.col)));
    }
  }

  const handlers = (pieceId: string) => ({
    onPointerDown: onPointerDown(pieceId),
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  });

  return { drag: active, target, handlers };
}
