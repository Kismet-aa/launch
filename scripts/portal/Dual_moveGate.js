/*
 *  废弃都市「dual00」传送门 —— 双刀线进飞花院的入口
 *
 *  对应源数据(v95 103000000.img / portal#27):
 *      pn="dual00"  pt=7(脚本型 portal)  x=-43 y=-144  script="Dual_moveGate"
 *  配套出口:废都后街 103050000 的 out00 portal(tm=103000000, tn=dual00)。
 *
 *  本脚本逐句照抄 mapleglory(VictoriaIsland.class)里 dualMoveGate 的字节码:
 *      playPortalSound();          -> invokeinterface ScriptManager.playPortalSE
 *      warp(103050000);            -> ldc_w 103050000 + invokeinterface ScriptManager.warp(int)
 *  即:**没有任何等级 / 任务 / subJob 前置**,就是把人送进废都后街;
 *  等级闸在飞花院里面另外三个脚本上(dual_lv20 / dual_lv25 / dual_lv30)。
 */
function enter(pi) {
    pi.playPortalSound();
    pi.warp(103050000);
    return true;
}