/*
    暗影双刀 10620
    English copy of the Chinese script; the wording here is authored, not sourced from a client.
    数据:Check.img/10620 的 endscript 指向本脚本,所以这个文件必须存在,
    否则服务端会记 "Quest 10620 is uncoded" 而任务无法接取/完成。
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
        qm.sendNext("The legendary Dual Blade has appeared at last! The Secret Flower Society and the Dual Blade still hold many mysteries, and I, Cassandra, shall solve every one of them.");
    }
    else if (status == 1) {
        qm.sendNextPrev("My informants are already gathering intelligence. You look free -- would you help me?");
    }
    else if (status == 2) {
        qm.sendNextPrev("Bring back 20 first-class secrets my informants hid on the monsters, and your reward will be generous.");
        qm.forceCompleteQuest();
        qm.dispose();
    }
}
