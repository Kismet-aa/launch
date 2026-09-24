/*
    Dual Blade quest 2368 -- English copy.
    Transcribed from scripts-zh-CN/quest/2368.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2368（清除痕迹）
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
        qm.sendNext("(You are ordered to erase the traces the darkness left, guarding the secret of the twin-blade line.)");
    } else if (status == 1) {
        qm.sendNextPrev("Complete this and you will earn more trust.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(4500);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
