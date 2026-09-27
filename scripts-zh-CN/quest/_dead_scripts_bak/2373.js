/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（艾瑞克要求你证明自己的实力，击败暗黑之影的爪牙。）");
    } else if (status == 1) {
        qm.sendNextPrev("只有真正的强者，才能继承暗影双刀的力量。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(12000);
        qm.sendNext("任务完成。");
        qm.dispose();
    }
}
