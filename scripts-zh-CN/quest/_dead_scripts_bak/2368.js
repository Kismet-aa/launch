/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（你奉命清除黑暗留下的痕迹，守护双刀一脉的秘密。）");
    } else if (status == 1) {
        qm.sendNextPrev("完成这项任务，你将获得更多信任。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(4500);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
