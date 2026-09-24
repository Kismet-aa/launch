/*
    暗影双刀 10618（达到100级）
    English copy of the Chinese script; the wording here is authored, not sourced from a client.
    数据:Check.img/10618 的 startscript 指向本脚本,所以这个文件必须存在,
    否则服务端会记 "Quest 10618 is uncoded" 而任务无法接取/完成。
    Act.img 没有奖励,所以这里不发东西;完成只为把链上的下一条解锁(前置要求 state=2)。
    写法上刻意不做两件事:不发 exp/物品(Act 已经发,重复发就是双倍),不越过玩法(本任务无打怪/交物要求)。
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
        qm.sendNext("Dual Blade level 100!");
    }
    else if (status == 1) {
        qm.sendNextPrev("You have reached level 100. An owl icon has been added to your quest log.");
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.dispose();
    }
}
