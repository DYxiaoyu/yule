// 本轮核心改动验证：门按钮文案 / 标题天数 / 第N年 / 刮刮乐六卡
var gate = document.getElementById('gate');
document.getElementById('gateEnter').click();
var gateGone = gate.classList.contains('gone');
var btnText = document.getElementById('gateEnter').textContent.trim();

var loveDays = document.getElementById('loveDays');
var cards = document.querySelectorAll('.scratch-card');
var ringNums = Array.prototype.map.call(document.querySelectorAll('.ring-num'), function (el) { return el.textContent.trim(); });
var canvases = document.querySelectorAll('.scratch-card canvas');

return {
  gateGone: gateGone,
  btnText: btnText,
  loveDays: loveDays.textContent,
  scratchCards: cards.length,
  scratchCanvases: canvases.length,
  ringNums: ringNums,
  kissStats: document.getElementById('kissStats').textContent
};
