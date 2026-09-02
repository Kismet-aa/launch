/*
    暗影双刀进阶任务 2369（达克鲁的日记）
    对齐 gms-95：双刀(subJob=1) 30级 持达克鲁日记(4032617) → 进阶 431 双刀客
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
        qm.sendNext("（达克鲁的日记里记载着双刀武者的秘辛。）每一任继承者，都要在三十级时接受第二次觉醒。");
    } else if (status == 1) {
        qm.sendAcceptDecline("你已经学会了双刀的基础。现在，去追寻达克鲁留下的试炼，证明你的资格吧。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.sendNext("找到达克鲁的日记并带回来，我会为你完成进阶。");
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
        qm.sendAcceptDecline("你带回了达克鲁的日记。里面记载着双刀客的真谛——现在，接受进阶吧。");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(431);   // 进阶 → 双刀客
            qm.forceCompleteQuest();
            qm.gainExp(10000);
            qm.gainItem(4032617, -1);  // 消耗达克鲁日记
            qm.sendNext("恭喜你，双刀客。你的双刀之路愈发稳固。");
            qm.dispose();
        }
    }
}
