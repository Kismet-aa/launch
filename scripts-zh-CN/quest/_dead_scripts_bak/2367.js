/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（你目击到了不该看到的东西，黑暗的气息在蔓延。）");
    } else if (status == 1) {
        qm.sendNextPrev("这件事必须报告给上级……去进一步调查吧。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(4000);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
