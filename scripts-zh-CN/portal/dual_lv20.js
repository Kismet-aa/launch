/*
 *  飞花院地下的等级闸 —— 挂在 103050300 的 portal 上(名字就叫 dual_lv20)。
 *  逐句照抄 mapleglory VictoriaIsland.dual_lv20 的字节码:
 *      if (getLevel() != 20) -> 提示 "You must be level 20." 后返回
 *      else -> playPortalSE(); warp(103050310);
 */
function enter(pi) {
    if (pi.getLevel() != 20) {
        pi.getPlayer().dropMessage(5, "你还没有 20 级,进不去。");
        return true;
    }
    pi.playPortalSound();
    pi.warp(103050310);
    return true;
}