/*
 *  飞花院地下的等级闸 —— 挂在 103050300 的 portal 上(名字就叫 dual_lv20)。
 *  照抄 mapleglory VictoriaIsland.dual_lv20 的字节码（if_icmplt = "小于才拦"）:
 *      if (getLevel() < 20) -> 提示 "You must be level 20." 后返回
 *      else -> playPortalSE(); warp(103050310);
 *  即 >= 20 级都能进（原版如此；曾误抄成 != 20，导致 21 级以上被错误拦下）。
 */
function enter(pi) {
    if (pi.getLevel() < 20) {
        pi.getPlayer().dropMessage(5, "你还没有 20 级,进不去。");
        return true;
    }
    pi.playPortalSound();
    pi.warp(103050310);
    return true;
}