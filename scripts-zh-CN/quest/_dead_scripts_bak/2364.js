/*
    暗影双刀剧情任务 2364（猫头鹰秀丽）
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
        qm.sendNext("（猫头鹰秀丽咕咕叫着，为你指明了修炼的方向。）");
    } else if (status == 1) {
        qm.sendNextPrev("想要掌握双刀的精髓，必须经历严格的修炼。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(3000);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
