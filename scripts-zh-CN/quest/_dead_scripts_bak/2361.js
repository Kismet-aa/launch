/*
    暗影双刀剧情任务 2361（延友的故事）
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
        qm.sendNext("（延友向你讲述了双刀门派的秘辛，以及雪姬的传说。）");
    } else if (status == 1) {
        qm.sendNextPrev("如果你真正继承了双刀之力，就去拜见雪姬小姐吧。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(2500);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
