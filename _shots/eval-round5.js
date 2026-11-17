// 本轮验证：扇形摊开选择 / 抽卡 / 换一张 / 天数独立行
var cards = Array.prototype.slice.call(document.querySelectorAll('.sc-card'));
var fanMsg0 = document.querySelector('.sc-card .scratch-msg').innerHTML;
var indFan = document.getElementById('scInd').textContent;

// 点第 3 张（index 2）抽选
cards[2].click();
var indPicked = document.getElementById('scInd').textContent;
var againShown = document.getElementById('scAgain').classList.contains('show');
var pickedCanvas = cards[2].querySelector('canvas').style.display;
var otherCanvas = cards[0].querySelector('canvas').style.display;
var pickedMsg = cards[2].querySelector('.scratch-msg').innerHTML;
var pickedTransform = cards[2].style.transform;

// 换一张 → 回扇形
document.getElementById('scAgain').click();
var indBack = document.getElementById('scInd').textContent;
var againHidden = !document.getElementById('scAgain').classList.contains('show');

// 天数字号
var love = document.getElementById('loveDays');
var h2 = document.querySelector('#moments .h2');
return {
  totalCards: cards.length,
  fanMsg0: fanMsg0,
  indFan: indFan,
  indPicked: indPicked,
  againShown: againShown,
  pickedCanvas: pickedCanvas,
  otherCanvas: otherCanvas,
  pickedMsg: pickedMsg,
  pickedTransform: pickedTransform,
  indBack: indBack,
  againHidden: againHidden,
  loveText: love ? love.textContent : null,
  loveSize: love ? parseFloat(getComputedStyle(love).fontSize) : 0,
  h2Size: h2 ? parseFloat(getComputedStyle(h2).fontSize) : 0
};
