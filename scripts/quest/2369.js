/*
    Dual Blade quest 2369 -- English copy.
    Transcribed from scripts-zh-CN/quest/2369.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    Flow: the diary(4032617) is granted by Act group 0 and consumed by Act group 1 --
    end() no longer removes it again.
    (Original notes, in Chinese:)
      暗影双刀进阶任务 2369（达克鲁的日记）
      对齐 gms-95：双刀(subJob=1) 30级 持达克鲁日记(4032617) → 进阶 431 双刀客
      95 用 subJobFlags=2 限双刀，83 无此字段，脚本用 getSubJob()==1 判断
*/
var status = -1;

function start(mode, type, selection) {
    // 2369 has no startscript, so the engine never calls start(); no-op guard only.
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
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendAcceptDecline("You brought back Dakru's diary. It holds the true meaning of the Dualer -- now, accept the advancement.");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(431);   // advancement -> Dualer
            qm.forceCompleteQuest();
            qm.gainExp(10000);
            qm.gainItem(4032617, -1);  // consume the diary (this quest has an endscript: Act group 1 never runs)
            qm.sendNext("Congratulations, Dualer. Your path with the twin blades grows steadier.");
            qm.dispose();
        }
    }
}
