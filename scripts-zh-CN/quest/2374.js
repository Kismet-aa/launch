/*
    暗影双刀三转任务 2374（艾瑞克的密信）
    对齐 gms-95：双刀(subJob=1) 55级 持艾瑞克密信(4032619) → 三转 432 双刀侠
    95 用 subJobFlags=2 限双刀，83 无此字段，脚本用 getSubJob()==1 判断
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
        qm.sendNext("（艾瑞克将一封密信郑重地交到你手中。）这是通往双刀侠之境的钥匙。你的双刀技艺，已经到了蜕变的临界点。");
    } else if (status == 1) {
        qm.sendAcceptDecline("当你做好心理准备时，带着这封密信回来。我将为你开启三转的试炼。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.sendNext("去完成艾瑞克的考验，然后带着密信回来。");
        qm.dispose();
    }
}

function end(mode, type, selection) {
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
        qm.sendAcceptDecline("（艾瑞克审视着你手中的密信。）密信上沾染了黑暗之力……你已准备好成为双刀侠了。");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(432);   // 三转 → 双刀侠
            qm.forceCompleteQuest();
            qm.gainExp(30000);
            qm.gainItem(4032619, -1);  // 消耗艾瑞克密信
            qm.sendNext("恭喜你，双刀侠。你的双刀已能撕裂黑暗。");
            qm.dispose();
        }
    }
}
