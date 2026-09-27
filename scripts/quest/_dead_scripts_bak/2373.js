/*
    Dual Blade quest 2373 -- English copy.
    Transcribed from scripts-zh-CN/quest/2373.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2373（艾瑞克的考验）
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
        qm.sendNext("(Eric demands proof of your strength: defeat the Shadow's minions.)");
    } else if (status == 1) {
        qm.sendNextPrev("Only the truly strong may inherit the power of the Dual Blade.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(12000);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
