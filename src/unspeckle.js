// Safari puts coloured dots in the light (Finn, 2026-12-26: "a bunch of little kind of bokeh RGB reflective dots in any kind of strong light source").
// Its privacy protection nudges the pixels of any canvas a page reads, and handing one to WebGL counts as reading it. A canvas is kept with
// its colours already times their alpha, so a glow's white at alpha 100 is 100; nudged to 101 and divided by the alpha again it comes to 257,
// and Safari lets that wrap round to 1. The pixel has lost its red, green or blue, and a glow drawn wide shows it as a soft dot.
// getImageData does the same sum but stops at 255, so there each canvas goes to the graphics card by way of that. Other browsers are left alone.
// WebKit put it right on 2026-10-20 (github.com/WebKit/WebKit/pull/76897); once every Safari has that, this file can go.
if (typeof WebGL2RenderingContext !== 'undefined' && navigator.vendor === 'Apple Computer, Inc.') {
  const P = WebGL2RenderingContext.prototype;
  for (const name of ['texImage2D', 'texSubImage2D']) {
    const send = P[name];
    P[name] = function (...a) {
      const i = a.length - 1, c = a[i];
      if (c instanceof HTMLCanvasElement && c.width && c.height) { const g = c.getContext('2d'); if (g) a[i] = g.getImageData(0, 0, c.width, c.height); }
      return send.apply(this, a);
    };
  }
}
