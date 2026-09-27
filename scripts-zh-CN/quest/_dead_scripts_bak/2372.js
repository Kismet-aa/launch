/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（你终于来到了艾瑞克的面前，他是一位强大的双刀导师。）");
    } else if (status == 1) {
        qm.sendNextPrev("你的双刀技艺已经得到了我的认可……但还有最后的考验。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(8000);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
