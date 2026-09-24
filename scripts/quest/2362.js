/*
    Dual Blade quest 2362 -- English copy.
    Transcribed from scripts-zh-CN/quest/2362.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情任务 2362（拜见雪姬小姐）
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
        qm.sendNext("(You finally meet the legendary Snowlily. Her gaze seems to see through your soul.)");
    } else if (status == 1) {
        qm.sendNextPrev("You do have the makings of a Dual Blade... go and pass the trial of awakening.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(3000);
        qm.sendNext("Quest complete.");
        qm.dispose();
    }
}
