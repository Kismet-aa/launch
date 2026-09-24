/*
    暗影双刀 10619
    English copy of the Chinese script; the wording here is authored, not sourced from a client.
    数据:Check.img/10619 的 endscript 指向本脚本,所以这个文件必须存在,
    否则服务端会记 "Quest 10619 is uncoded" 而任务无法接取/完成。
    奖励由 Act.img 发放,这里只负责对话与完成。
    写法上刻意不做两件事:不发 exp/物品(Act 已经发,重复发就是双倍),不越过玩法(本任务无打怪/交物要求)。
*/
var status = -1;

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
        qm.sendNext("Hello! The class everyone has been waiting for -- the #b#eDual Blade#n#k -- is here at last.");
    }
    else if (status == 1) {
        qm.sendNextPrev("Faster than a shadow, stronger than the dark.");
    }
    else if (status == 2) {
        qm.sendNextPrev("Please accept this gift for new Dual Blades.");
        qm.forceCompleteQuest();
        qm.dispose();
    }
}
