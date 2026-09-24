/*
    Dual Blade quest 2374 -- English copy.
    Transcribed from scripts-zh-CN/quest/2374.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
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
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendNext("(Eric places a sealed letter in your hand.) This is the key to the Dual Blader's path. Your skill stands at the point of transformation.");
    } else if (status == 1) {
        qm.sendAcceptDecline("When you are ready, bring this letter back. I will open the third advancement trial for you.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.sendNext("Finish Eric's trial and bring the letter back.");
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
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendAcceptDecline("(Eric examines the letter.) Darkness clings to it... you are ready to become a Dual Blader.");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(432);   // 3rd advancement -> Dual Blader
            qm.forceCompleteQuest();
            qm.gainExp(30000);
            qm.gainItem(4032619, -1);  // consume Eric's letter
            qm.sendNext("Congratulations, Dual Blader. Your blades can now tear the dark apart.");
            qm.dispose();
        }
    }
}
