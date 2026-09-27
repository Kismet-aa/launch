/*
 *  飞花院地下的等级闸 —— 挂在 103050300 的 portal 上(名字就叫 dual_lv25)。
 *  照抄 mapleglory VictoriaIsland.dual_lv25 的字节码（if_icmplt = "小于才拦"）:
 *      if (getLevel() < 25) -> 提示 "You must be level 25." 后返回
 *      else -> playPortalSE(); warp(103050340);
 *  即 >= 25 级都能进（原版如此；曾误抄成 != 25，导致 26 级以上被错误拦下）。
 */
function enter(pi) {
    if (pi.getLevel() < 25) {
        pi.getPlayer().dropMessage(5, "你还没有 25 级,进不去。");
        return true;
    }
    pi.playPortalSound();
    pi.warp(103050340);
    return true;
}