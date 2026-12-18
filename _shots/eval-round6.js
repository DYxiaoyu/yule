// 复现：点击第 3 张卡后立即截图，看 picked 态渲染是否异常
var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
var st = document.createElement('style');
st.textContent = '.sc-card { transition: none !important; }';
document.head.appendChild(st);
cards[2].click();
var c = cards[2];
var cv = c.querySelector('canvas');
var msg = c.querySelector('.scratch-msg');
return {
  ind: document.getElementById('scInd').textContent,
  pickedMsg: msg.innerHTML.slice(0, 40),
  cvDisplay: cv.style.display,
  cvW: cv.width,
  cvH: cv.height,
  cardW: c.offsetWidth,
  cardH: c.offsetHeight,
  cardTransform: c.style.transform,
  otherCardMsg: cards[0].querySelector('.scratch-msg').innerHTML,
  otherCardTransform: cards[0].style.transform,
  otherOpacity: cards[0].style.opacity,
  otherZ: cards[0].style.zIndex
};
