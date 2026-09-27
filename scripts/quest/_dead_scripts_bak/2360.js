/*
    Dual Blade quest 2360 -- English copy.
    Transcribed from scripts-zh-CN/quest/2360.js line by line: same guards, same quest calls,
    same ordering. Only the text differs.
    (Original notes, in Chinese:)
      暗影双刀剧情 2360（西瓦的故事）
      双刀(subJob=1) 19级 前置2380 → 接取，对话推进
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
        qm.sendNext("(A warrior of the Secret Flower Society tells you how the twin blades began.) Long ago there was a warrior named Shiva...");
    } else if (status == 1) {
        qm.sendNextPrev("He founded the twin-blade school and walked the dark with two blades. We are all his heirs.");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(2000);
        qm.sendNext("Go and hear Yeonwoo's story; he will tell you more.");
        qm.dispose();
    }
}
