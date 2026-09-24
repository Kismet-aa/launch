/*
 *  盗贼秘密基地(103000003)里那个「secret00」门 —— 由本脚本驱动。
 *  源数据:v95 103000003.img / portal#5  pn="secret00" pt=7 x=49 y=-95 script="dual_secret"
 *
 *  语义照抄 mapleglory VictoriaIsland.dualSecret 的字节码:
 *      若任务 2369 已开始,并且身上没有 4032617 -> playPortalSE(); 进入 910350100(out00)
 *  原版用的是「实例地图 + 600 秒时限」(warpInstance);端口这边按普通传送实现,
 *  区别只在于不会自动踢人 / 不设时限。
 */
function enter(pi) {
    if (!pi.isQuestStarted(2369)) {
        return true;
    }
    if (pi.getPlayer().haveItem(4032617, 1, false, false)) {
        return true;
    }
    pi.playPortalSound();
    pi.warp(910350100, "out00");
    return true;
}
