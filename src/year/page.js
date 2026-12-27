// The loading screen between two parts of Story mode: a page of the book. words: what it says, over and under the bar.
export function page(loading, small = '', big = '') {
  const badge = loading.querySelector('svg.badge'); if (badge) badge.style.display = 'none';
  loading.style.background = '#efe6cf';
  loading.insertAdjacentHTML('afterbegin', `<div style="font-family:Georgia,'Times New Roman',serif;color:#2c261c;text-align:center;margin:0 0 6vh"><div style="font-size:clamp(18px,3vh,30px)">${small}</div><div style="font-size:clamp(30px,6.4vh,64px);margin-top:1.6vh">${big}</div></div>`);
}
