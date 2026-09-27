/*
 *  飞花院地下的等级闸 —— 挂在 103050300 的 portal 上(名字就叫 dual_lv30)。
 *  照抄 mapleglory VictoriaIsland.dual_lv30 的字节码（if_icmplt = "小于才拦"）:
 *      if (getLevel() < 30) -> 提示 "You must be level 30." 后返回
 *      else -> playPortalSE(); warp(103050370);
 *  即 >= 30 级都能进（原版如此；曾误抄成 != 30，导致 31 级以上被错误拦下）。
 */
function enter(pi) {
    if (pi.getLevel() < 30) {
        pi.getPlayer().dropMessage(5, "你还没有 30 级,进不去。");
        return true;
    }
    pi.playPortalSound();
    pi.warp(103050370);
    return true;
}