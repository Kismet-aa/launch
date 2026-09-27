/*
    Dual Blade quest 2372 -- English copy.
    Transcribed from scripts-zh-CN/quest/2372.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2372（拜见艾瑞克）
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
        qm.sendNext("(You stand at last before Eric, a powerful master of the twin blades.)");
    } else if (status == 1) {
        qm.sendNextPrev("Your skill has earned my recognition... but one final trial remains.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(8000);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
