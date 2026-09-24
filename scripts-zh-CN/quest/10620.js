/*
    暗影双刀 10620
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
        qm.sendNext("传说中的暗影双刀终于出现了！关于飞花团和暗影双刀，还有很多未解之谜，但是我卡珊德拉大人一定会把它们一一解开！");
    }
    else if (status == 1) {
        qm.sendNextPrev("我的情报员们已经去搜集他们的情报了。我看你好像很闲的样子，能帮我一个忙吗？");
    }
    else if (status == 2) {
        qm.sendNextPrev("把情报员藏在怪物身上的一级秘密带回来20个，辛苦费非常丰厚。");
        qm.forceCompleteQuest();
        qm.dispose();
    }
}
