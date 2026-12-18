// 复现：fan → 点卡 → 刮开 → 换一张 → 再点已刮卡，各阶段 msg 内容
var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
var st = document.createElement('style');
st.textContent = '.sc-card { transition: none !important; }';
document.head.appendChild(st);
var getMsg = function (i) { return cards[i].querySelector('.scratch-msg').innerHTML; };

// 阶段1：fan 态
var fanMsg2 = getMsg(2);
// 阶段2：点第 3 张 → picked
cards[2].click();
var pickedMsg2 = getMsg(2);
// 阶段3：刮开
var cv = cards[2].querySelector('canvas');
var ctx = cv.getContext('2d');
cv.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
ctx.fillStyle = 'rgba(255,255,255,1)';
ctx.globalCompositeOperation = 'destination-out';
ctx.fillRect(0, 0, cv.width, cv.height);
cv.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
var done = cv.dataset.done;
var afterScratchMsg2 = getMsg(2);
// 阶段4：换一张 → fan 态
document.getElementById('scAgain').click();
var fanMsg2b = getMsg(2);
var fanMsg0 = getMsg(0);
// 阶段5：再点已刮卡（第 3 张）
cards[2].click();
var pickedMsg2b = getMsg(2);
var cv2 = cards[2].querySelector('canvas');
var cvDisplay = cv2.style.display;
return {
  fanMsg2: fanMsg2,
  pickedMsg2: pickedMsg2,
  done: done,
  afterScratchMsg2: afterScratchMsg2,
  fanMsg2b: fanMsg2b,
  fanMsg0: fanMsg0,
  pickedMsg2b: pickedMsg2b,
  cvDisplay: cvDisplay
};
