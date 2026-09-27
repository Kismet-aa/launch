/*
    浑浊的玻璃珠 (2430071) —— 暗影双刀任务 2363「觉醒的时刻」
    对齐 gms-95：双击打碎玻璃珠 -> 得到慧眼(4032616)，再交给飞花院的雪姬完成觉醒。
*/
function start() {
    if (!im.isQuestStarted(2363)) {
        im.playerMessage(5, "现在还不需要打碎这颗玻璃珠。");
        im.dispose();
        return;
    }
    if (im.haveItem(4032616, 1)) {
        im.playerMessage(5, "慧眼已经在你的手里了，把它交给飞花院的雪姬吧。");
        im.dispose();
        return;
    }
    if (!im.canHold(4032616, 1)) {
        im.playerMessage(5, "请先在其它栏位腾出一格空间，再来打碎玻璃珠。");
        im.dispose();
        return;
    }
    im.gainItem(4032616);
    im.removeAll(2430071);
    im.showInfo("Effect/OnUserEff/normalEffect/mushroomcastle/chatBalloon2");
    im.playerMessage(6, "玻璃珠碎裂了……里面装的是传说中的慧眼！");
    im.dispose();
}
