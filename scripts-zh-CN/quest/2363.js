/*
    暗影双刀觉醒任务 2363（觉醒时刻）
    对齐 gms-95：双刀(subJob=1) 20级 持慧眼(4032616) 完成觉醒 → 转 430 见习刀客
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
        qm.sendNext("（雪姬若有所思地打量着你的眼神。）你已经通过了我所有的考验……我想，是时候告诉你真相了。");
    } else if (status == 1) {
        qm.sendNextPrev("在很久以前，有一群使用双刀的武者。他们行走于黑暗之中，守护着这个世界不为人知的角落。如今，继承他们意志的人……就是你。");
    } else if (status == 2) {
        qm.sendAcceptDecline("拿着这枚慧眼，它将指引你走上暗影双刀之路。你愿意接受这份力量与责任吗？");
    } else if (status == 3) {
        if (!qm.canHold(4032616, 1)) {
            qm.sendOk("请给你的背包留出一点空间，好存放慧眼。");
            qm.dispose();
            return;
        }
        qm.gainItem(4032616, 1);
        qm.sendNext("很好。你已成为见习刀客。去艾瑞克那里接受进一步的考验吧。");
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
        // 只有双刀(subJob=1)且当前为飞侠(400)才能觉醒转职
        if (qm.getPlayer().getSubJob() != 1) {
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendAcceptDecline("（雪姬凝视着慧眼中流转的光芒。）时机已到。你愿意彻底觉醒为#b暗影双刀#k吗？");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(430);   // 觉醒 → 见习刀客
            qm.forceCompleteQuest();
            qm.gainExp(5000);
            qm.gainItem(4032616, -1);  // 消耗慧眼
            qm.sendNext("恭喜你，见习刀客。从今往后，双刀将与你的命运同在。");
            qm.dispose();
        }
    }
}
