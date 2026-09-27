/*
 *  飞花院上层那个 portal(103050100 上挂着 dual_ballRoom)。
 *  照抄 mapleglory VictoriaIsland.dualBallRoom 的字节码:
 *      若任务 2363 正在进行中(hasQuestStarted) -> playPortalSE(); warp(910350000, "out00");
 *  即"珠房"的入口 —— 原版要求"进行中"（打进珠子正是 2363 的完成方式），
 *  曾误抄成"已完成(isQuestCompleted)"，会让接了任务的人也进不去。
 */
function enter(pi) {
    if (pi.isQuestStarted(2363)) {
        pi.playPortalSound();
        pi.warp(910350000, "out00");
    }
    return true;
}