/*
    暗影双刀进阶任务 2369（达克鲁的日记）
    对齐 gms-95：双刀(subJob=1) 30级 持达克鲁日记(4032617) → 进阶 431 双刀客
    95 用 subJobFlags=2 限双刀，83 无此字段，脚本用 getSubJob()==1 判断
    流程说明：
      - 接取：2369 的 Check 组0 没有 startscript，引擎不会调用本脚本 start()；
        达克鲁日记(4032617) 由 Act 2369 组0 发放。
      - 交付：日记由 Act 2369 组1 消耗(-1)，end() 里不再重复扣除。
*/
var status = -1;

function start(mode, type, selection) {
    // 2369 无 startscript，正常不会被调用；保留空实现以防外部触发（原实现含 forceStartQuest，属隐患）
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
            qm.gainItem(4032617, -1);  // 消耗达克鲁日记（本任务有 endscript：Act 组1 不执行，必须在脚本里扣）
            qm.sendNext("恭喜你，双刀客。你的双刀之路愈发稳固。");
            qm.dispose();
        }
    }
}
