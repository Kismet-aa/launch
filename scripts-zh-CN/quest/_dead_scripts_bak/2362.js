/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（你终于见到了传说中的雪姬。她审视着你的眼神，仿佛看穿了你的灵魂。）");
    } else if (status == 1) {
        qm.sendNextPrev("你身上确实有双刀的资质……去完成觉醒的试炼吧。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(3000);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
