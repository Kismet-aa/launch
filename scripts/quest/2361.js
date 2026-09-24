/*
    Dual Blade quest 2361 -- English copy.
    Transcribed from scripts-zh-CN/quest/2361.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2361（延友的故事）
      双刀(subJob=1) 专属剧情，对话推进
*/
var status = -1;

function start(mode, type, selection) {
    if (mode == -1) {
        qm.dispose();
        return;
    }
    if (mode == 1) {
        status++;
    } else {
        status--;
    }
    if (status == 0) {
        if (qm.getPlayer().getSubJob() != 1) {
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendNext("(Yeonwoo tells you the secrets of the twin-blade school, and the legend of Snowlily.)");
    } else if (status == 1) {
        qm.sendNextPrev("If you truly carry the power of the twin blades, go and meet Lady Snowlily.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(2500);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
