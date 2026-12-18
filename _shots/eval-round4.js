// 本轮验证：进门引导提示 / 天数字号 / 堆叠卡滑动切换
var gate = document.getElementById('gate');
document.getElementById('gateEnter').click();
var cueShown = document.getElementById('scrollCue').classList.contains('show');

var h2 = document.querySelector('.h2');
var love = document.getElementById('loveDays');
var sameSize = love && h2 && Math.abs(parseFloat(getComputedStyle(love).fontSize) - parseFloat(getComputedStyle(h2).fontSize)) < 0.5;

var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
var visible = cards.filter(function (c) { return c.style.display !== 'none'; }).length;
var ind0 = document.getElementById('scInd').textContent;

// 模拟左滑（下一张）
var stack = document.getElementById('scStack');
var r = stack.getBoundingClientRect();
var cx = r.left + r.width / 2;
stack.dispatchEvent(new MouseEvent('mousedown', { clientX: cx, bubbles: true }));
stack.dispatchEvent(new MouseEvent('mouseup', { clientX: cx - 90, bubbles: true }));
var indAfterLeft = document.getElementById('scInd').textContent;

// 模拟右滑（回上一张）
stack.dispatchEvent(new MouseEvent('mousedown', { clientX: cx, bubbles: true }));
stack.dispatchEvent(new MouseEvent('mouseup', { clientX: cx + 90, bubbles: true }));
var indAfterRight = document.getElementById('scInd').textContent;

// 边界：在第 1 张时右滑不应越界
stack.dispatchEvent(new MouseEvent('mousedown', { clientX: cx, bubbles: true }));
stack.dispatchEvent(new MouseEvent('mouseup', { clientX: cx + 90, bubbles: true }));
var indAtBoundary = document.getElementById('scInd').textContent;

return {
  cueShown: cueShown,
  loveText: love ? love.textContent : null,
  sameSizeAsH2: sameSize,
  totalCards: cards.length,
  visibleCards: visible,
  ind0: ind0,
  indAfterLeft: indAfterLeft,
  indAfterRight: indAfterRight,
  indAtBoundary: indAtBoundary
};
