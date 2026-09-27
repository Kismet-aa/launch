/*
    密室（910350100）进入脚本 —— 2369「达克鲁的日记」的召唤环节。
    对照 95 的 dualDiary（mapleglory VictoriaIsland.dualDiary）：
        若 QR(2369) 已是 "1" -> 什么都不做；
        否则 -> useSummoningSack(2109012, 98, 149)（在 (98,149) 使用召唤袋）+ 写 QR(2369)="1"。
    召唤袋 2109012（Item.wz/Consume/0210.img/02109012）的 mob 列表共 15 条，id 全部是 9001019
    （已逐条核对 95 原版数据）——即"使用召唤袋"的结果就是召唤这一只，故这里直接 spawn 9001019，
    与原版行为等价（仅省去物品使用的客户端视觉表现）。
    击杀后由 drop_data 掉落「先代黑暗领主的日记本」(4032617)。
    挂载依据：BeiDou 的 MapFactory 对 info/onUserEnter 为空的图会用 mapid 兜底
    （MapleMap.onUserEnter = "910350100" -> map/onUserEnter/910350100.js），无需改 wz。
*/// <reference path="../../npc/_base.js" />
function start(ms) {
    if (!ms.isQuestStarted(2369)) {
        return;                                  // 只有 2369 进行中的角色才触发
    }
    if (ms.getQuestProgress(2369, 0) === "1") {
        return;                                  // 只召唤一次（对照原版 QR 守卫）
    }
    ms.spawnMonster(9001019, 98, 149);
    ms.setQuestProgress(2369, 0, "1");
}
