// 本轮改动核心路径：门进入 + 添加纪念日弹窗
var gate = document.getElementById('gate');
document.getElementById('gateEnter').click();
var gateGone = gate.classList.contains('gone');

var modal = document.getElementById('momentModal');
document.getElementById('momentAddBtn').click();
var modalShown = !modal.hidden;

document.getElementById('momentName').value = '第一次旅行';
document.getElementById('momentDate').value = '2025-10-01';
document.getElementById('momentAdd').click();

var cardsAfter = document.querySelectorAll('.moment-card').length;
var firstCard = document.querySelector('.moment-card .moment-meta .moment-name');
var secondCardName = document.querySelectorAll('.moment-card .moment-meta .moment-name')[1];
var modalClosed = modal.hidden;

document.getElementById('momentAddBtn').click();
var modalShownAgain = !modal.hidden;
document.getElementById('momentCancel').click();
var modalClosedByCancel = modal.hidden;

return {
  gateGone: gateGone,
  modalShown: modalShown,
  cardsAfter: cardsAfter,
  firstCard: firstCard ? firstCard.textContent : null,
  secondCardName: secondCardName ? secondCardName.textContent : null,
  modalClosed: modalClosed,
  modalShownAgain: modalShownAgain,
  modalClosedByCancel: modalClosedByCancel,
  kissStats: document.getElementById('kissStats').textContent
};
