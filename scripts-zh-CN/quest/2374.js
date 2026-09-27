/*
    暗影双刀三转任务 2374（艾瑞克的密信）
    对齐 gms-95：双刀(subJob=1) 55级 持艾瑞克密信(4032619) → 三转 432 双刀侠
    95 用 subJobFlags=2 限双刀，83 无此字段，脚本用 getSubJob()==1 判断
    流程说明：
      - 接取：2374 的 Check 组0 没有 startscript，引擎不会调用本脚本 start()；
        艾瑞克密信(4032619) 由 Act 2374 组0 发放。
      - 交付：密信由 Act 2374 组1 消耗(-1)，end() 里不再重复扣除。
*/
var status = -1;

function start(mode, type, selection) {
    // 2374 无 startscript，正常不会被调用；保留空实现以防外部触发（原实现含 forceStartQuest，属隐患）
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
        qm.sendAcceptDecline("（艾瑞克审视着你手中的密信。）密信上沾染了黑暗之力……你已准备好成为双刀侠了。");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(432);   // 三转 → 双刀侠
            qm.forceCompleteQuest();
            qm.gainExp(30000);
            // 艾瑞克密信由 Act 2374 组1 消耗(-1)，这里不再重复扣除
            qm.sendNext("恭喜你，双刀侠。你的双刀已能撕裂黑暗。");
            qm.dispose();
        }
    }
}
