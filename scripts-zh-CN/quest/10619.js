/*
    暗影双刀 10619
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
        qm.sendNext("你好！大家翘首以盼的新职业#b#e暗影双刀#n#k终于发布了。");
    }
    else if (status == 1) {
        qm.sendNextPrev("比影子更快！比黑暗更强！敬请期待暗影双刀今后的表现。");
    }
    else if (status == 2) {
        qm.sendNextPrev("这是给各位双刀的新手礼物，请收下吧。");
        qm.forceCompleteQuest();
        qm.dispose();
    }
}
