/*
 *  飞花院上层那个 portal(103050100 上挂着 dual_ballRoom)。
 *  照抄 mapleglory VictoriaIsland.dualBallRoom 的字节码:
 *      若任务 2363 已完成 -> playPortalSE(); warp(910350000, "out00");
 *  即"球房"的入口。910350000 这张图如果端口里没有,这个门就传不出去(需要一起补)。
 */
function enter(pi) {
    if (pi.isQuestCompleted(2363)) {
        pi.playPortalSound();
        pi.warp(910350000, "out00");
    }
    return true;
}