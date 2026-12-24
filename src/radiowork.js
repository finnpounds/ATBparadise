// Plays one of radiomusic.js's songs into numbers off the main thread: about a second's work, which would be sixty frames.
import { make } from './radiomusic.js';
onmessage = ({ data: id }) => { const x = make(id); postMessage({ id, x }, [x.buffer]); };
