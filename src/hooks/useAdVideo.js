import { useEffect, useRef } from 'react';
import { useIsPresent } from 'framer-motion';
import { removePlayer, setPlayer } from '../lib/sound';

/** Plays a <video> with sound while `play` and `sound` are true. Returns its ref. */
export default function useAdVideo({ play, sound, rank, onFail }) {
  const ref = useRef(null);
  const present = useIsPresent(); // false while it is animating away

  useEffect(() => {
    setPlayer(ref.current, { play, sound: sound && present, rank, onFail });
  }, [play, sound, present, rank, onFail]);

  useEffect(() => {
    const v = ref.current;
    return () => removePlayer(v);
  }, []);

  return ref;
}
