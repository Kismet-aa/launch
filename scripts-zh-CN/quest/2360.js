/*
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
            qm.sendOk("这不是你该走的路。");
            qm.dispose();
            return;
        }
        qm.sendNext("（飞花团的武者向你讲述了双刀起源的故事。）很久以前，有一位名叫西瓦的武者……");
    } else if (status == 1) {
        qm.sendNextPrev("他开创了双刀流派，以双刀之姿行走于黑暗。而我们，都是他的传承者。");
    } else if (status == 2) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.gainExp(2000);
        qm.sendNext("去听听延友的故事吧，他会告诉你更多。");
        qm.dispose();
    }
}
