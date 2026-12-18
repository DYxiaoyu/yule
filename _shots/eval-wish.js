// 心愿单核心流程验证：解锁 → 写心愿 → 填回报 → 生成卡片
document.getElementById('gate').classList.add('gone');
document.body.classList.remove('locked');

var w = document.getElementById('wishInput');
w.value = '带我去看海';
document.getElementById('wishBtn').click();
var rewardShown = !document.getElementById('wishReward').hidden;
var rewardHint = document.getElementById('wishRewardText').textContent || '';

var r = document.getElementById('rewardInput');
r.value = '陪你打一晚上游戏';
document.getElementById('rewardBtn').click();

return {
  rewardShownAfterWish: rewardShown,
  rewardHint: rewardHint,
  wishCount: document.getElementById('wishCount').textContent,
  wishDoneCount: document.getElementById('wishDoneCount').textContent,
  wishCards: document.querySelectorAll('.wish-card').length,
  wishText: document.querySelector('.wish-text') ? document.querySelector('.wish-text').textContent : null,
  payText: document.querySelector('.wish-pay b') ? document.querySelector('.wish-pay b').textContent : null,
  emptyStateGone: !document.querySelector('.wish-empty'),
  inputCleared: document.getElementById('wishInput').value === '',
  rewardPanelHidden: document.getElementById('wishReward').hidden
};
