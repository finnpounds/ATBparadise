// Who sat for Saskia's bronzes (artMesh.js casts them): nine people off the street, and the rider of "Day Off". Their looks only; nobody here is in the game as themselves.
export { person, live } from './peopleMesh.js';
const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'none', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more }), look = (hair, height, beard = 'none') => ({ skin: 2, hair, hairColor: 'brown', beard, height });
export const HELD_OFF = {
  folk: [{ kit: kit('tee-rust', 'work-pants', 'boots', { head: 'mill-cap' }), look: look('short', 184, 'full') }, { kit: kit('breton', 'jeans-rolled', 'samba'), look: look('bun', 163) }, { kit: kit('thermal', 'overalls', 'wellies'), look: look('curly', 171) }, { kit: kit('tee-sky', 'baggies-navy', 'teva', { head: 'bucket' }), look: look('long', 176) }, { kit: kit('wool-sweater', 'cords', 'docs', { over: 'cardigan' }), look: look('bald', 168, 'full') },
    { kit: kit('tank-white', 'jorts-knee', 'chucks-red'), look: look('afro', 179) }, { kit: kit('flannel-red', 'dickies-khaki', 'work-boots', { carry: 'daypack' }), look: look('ponytail', 166) }, { kit: kit('tee-cream', 'g-shorts', 'chaco', { head: 'straw-hat' }), look: look('shaggy', 187) }, { kit: kit('thermal', 'work-pants', 'boston-clogs', { over: 'chore-coat', head: 'beret' }), look: look('short', 160) }],
  rider: { kit: kit('tee-cream', 'baggies-teal', 'vans-old-skool', { head: 'cap-flipped' }), look: look('ponytail', 170) },
};
