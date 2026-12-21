// Makes soundkit.js's sounds off the main thread, for the ones first wanted in the middle of a ride (sound.js `offThread`):
// a loop takes up to 40 ms, two or three frames' worth.
import * as kit from './soundkit.js';
onmessage = ({ data: { id, name, args } }) => { const x = kit[name](...args); postMessage({ id, x }, [x.buffer]); };
