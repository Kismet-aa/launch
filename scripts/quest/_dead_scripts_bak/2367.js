/*
    Dual Blade quest 2367 -- English copy.
    Transcribed from scripts-zh-CN/quest/2367.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2367（目击者）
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
        qm.sendNext("(You have seen what you should not have; the stench of darkness is spreading.)");
    } else if (status == 1) {
        qm.sendNextPrev("This must be reported... go and investigate.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(4000);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
