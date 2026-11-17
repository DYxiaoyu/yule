// 最终验证：抽卡 → 刮开（不透明擦除）→ done 触发
var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
var st = document.createElement('style');
st.textContent = '.sc-card { transition: none !important; }';
document.head.appendChild(st);
cards[2].click();
var cv = cards[2].querySelector('canvas');
var ctx = cv.getContext('2d');
// 真实刮卡路径：mousedown → 不透明擦除 → mouseup(check)
cv.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
ctx.fillStyle = 'rgba(255,255,255,1)';
ctx.globalCompositeOperation = 'destination-out';
ctx.fillRect(0, 0, cv.width, cv.height);
cv.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
return {
  done: cv.dataset.done || null,
  cvOpacity: cv.style.opacity,
  cvW: cv.width,
  cvH: cv.height
};
