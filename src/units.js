// Every number a player reads is imperial (Finn, 2026-12-22: "All units imperial"). The game itself works in metres, m/s, kilograms
// and degrees Celsius, in its physics, its saves and its data: turn them round here, only where they are shown. The sizes of bike
// parts are the exception and stay as they are sold (31.8 mm, 700c). No imports, no rendering.
export const FT = 3.28084, YD = 1.09361, MI = 1609.344, MPH = 2.236936;   // feet and yards in a metre, metres in a mile, mph in a m/s
const comma = n => Math.round(n).toLocaleString('en-US');
export const mph = (ms, d = 0) => (ms * MPH).toFixed(d);                  // m/s to mph, the number alone
export const kmhToMph = (kmh, d = 0) => mph(kmh / 3.6, d);
export const ft = (m, d = 0) => d ? (m * FT).toFixed(d) : comma(m * FT);  // the number alone
export const feet = (m, d = 0) => `${ft(m, d)} ft`;
export const yd = m => Math.round(m * YD);
export const miles = (m, d = 1) => (m / MI).toFixed(d);
// How far off a thing is: feet up to about a thousand, to the nearest ten (or closer when it is close), then miles.
export const far = m => m * FT < 95 ? `${Math.round(m * FT)} ft` : m * FT < 995 ? `${Math.round(m * FT / 10) * 10} ft` : `${miles(m)} mi`;
// A small gap, as how wide a shot went: inches, then feet.
export const gap = m => Math.abs(m) * FT < 3 ? `${Math.max(1, Math.round(Math.abs(m) * FT * 12))} in` : `${(Math.abs(m) * FT).toFixed(1)} ft`;
export const inches = cm => Math.round(cm / 2.54);
export const lb = kg => kg * 2.20462;
export const pounds = (kg, d = 0) => `${lb(kg).toFixed(d)} lb`;
export const ounces = g => `${(g / 28.3495).toFixed(1)} oz`;
export const degF = c => Math.round(c * 9 / 5 + 32);
export const tall = cm => { const i = inches(cm); return `${Math.floor(i / 12)}′${i % 12}″`; };   // a person's height
export const climb = ms => `${Math.round(Math.abs(ms) * FT * 6) * 10} ft/min`;   // how fast a wing goes up or down
export const said = m => far(m).replace(/ ft$/, ' feet').replace(/ mi$/, ' miles');   // the same as somebody says it
