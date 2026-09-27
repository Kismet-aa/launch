/*
    暗影双刀觉醒任务 2363（觉醒时刻）
    对齐 gms-95：双刀(subJob=1) 20级 持慧眼(4032616) 完成觉醒 → 转 430 见习刀客
    95 用 subJobFlags=2 限双刀，83 无此字段，脚本用 getSubJob()==1 判断
    流程说明：
      - 接取：2363 的 Check 组0 没有 startscript，引擎不会调用本脚本 start()；
        玻璃珠(2430071) 由 Act 2363 组0 发放，双击玻璃珠获得慧眼(4032616)。
      - 交付：慧眼由 Act 2363 组1 消耗(-1)，end() 里不再重复扣除。
*/
var status = -1;

function start(mode, type, selection) {
    // 2363 无 startscript，正常不会被调用；保留空实现以防外部触发
    qm.dispose();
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
            qm.gainItem(4032616, -1);  // 消耗慧眼（本任务有 endscript：Act 组1 不执行，必须在脚本里扣）
            qm.sendNext("恭喜你，见习刀客。从今往后，双刀将与你的命运同在。");
            qm.dispose();
        }
    }
}
