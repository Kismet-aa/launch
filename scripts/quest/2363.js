/*
    Dual Blade quest 2363 -- English copy.
    Transcribed from scripts-zh-CN/quest/2363.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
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
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendNext("(Snowlily studies your eyes.) You have passed every trial I set... I think it is time you learned the truth.");
    } else if (status == 1) {
        qm.sendNextPrev("Long ago there were warriors who wielded twin blades. They walked in the dark, guarding corners of this world no one knows. And now the one who inherits their will... is you.");
    } else if (status == 2) {
        qm.sendAcceptDecline("Take this Insight Eye; it will guide you onto the path of the Dual Blade. Will you accept this power and its burden?");
    } else if (status == 3) {
        if (!qm.canHold(4032616, 1)) {
            qm.sendOk("Please make room in your inventory for the Insight Eye.");
            qm.dispose();
            return;
        }
        qm.gainItem(4032616, 1);
        qm.sendNext("Very good. You are a Blade Recruit now. Go to Eric for the trial that follows.");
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
        // only a Dual Blade(subJob=1)and currently a Rogue(400)may awaken
        if (qm.getPlayer().getSubJob() != 1) {
            qm.sendOk("This is not the path for you.");
            qm.dispose();
            return;
        }
        qm.sendAcceptDecline("(Snowlily watches the light moving inside the Insight Eye.) The hour has come. Will you awaken fully as #bDual Blade#k?");
    } else if (status == 1) {
        if (qm.getPlayer().getSubJob() == 1) {
            qm.changeJobById(430);   // awakening -> Blade Recruit
            qm.forceCompleteQuest();
            qm.gainExp(5000);
            qm.gainItem(4032616, -1);  // consume the Insight Eye
            qm.sendNext("Congratulations, Blade Recruit. From now on the twin blades and your fate are one.");
            qm.dispose();
        }
    }
}
