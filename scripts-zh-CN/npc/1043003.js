/*
 蓝色酒瓶（NPC 1043003）——「第五项任务 - 捏造」(2358) 安装炸弹
 95 版还原 + 完成后锁定：
   1. 任务 2358 进行中才响应；否则无动作
   2. 本位置已记录（或任务已集齐）→ 提示"已经装过了"，不再响应
   3. 确认后把本位置编号追加到【唯一进度槽：2358 槽0】
      —— 严禁写其它槽：服务端会把任务所有槽拼接后发给客户端，
         客户端拿本地条件 "211" 逐段校验；多写槽会污染进度串，
         导致任务永远显示"进行中"、无法交付。
   4. 三处 1/2/3 集齐 → 槽0 改为 "211"（= 2358 交付条件）
   5. 提示"炸弹已经设置好了。（n/3）"
 位置：售票处=1、废弃工地(本服用南方工地 103010000)=2、爵士酒吧(103000003)=3
*/

function start() {
    if (!cm.isQuestStarted(2358)) {
        cm.dispose();
        return;
    }
    if (slotValue() == "211") {
        // 已集齐：重写同值一次，触发服务端把进度串 "211" 下发给客户端（幂等，无副作用）
        cm.setQuestProgress(2358, 0, "211");
        cm.sendOk("这里已经装过炸弹了。");
        cm.dispose();
        return;
    }
    if (isDone()) {
        cm.sendOk("这里已经装过炸弹了。");
        cm.dispose();
        return;
    }
    cm.sendYesNo("这里有一个蓝色的瓶子，要在这里安装炸弹吗？");
}

function action(mode, type, selection) {
    if (mode != 1) {
        cm.dispose();
        return;
    }
    if (isDone()) {
        cm.dispose();
        return;
    }
    markDone();
    cm.sendOk("炸弹已经设置好了。（" + doneCount() + "/3）");
    cm.dispose();
}

function getLocationKey(mapId) {
    if (mapId == 103000003) {
        return "3";
    }
    if (mapId == 103010000 || mapId == 103010100) {
        return "2";
    }
    return "1";
}

/* 读取唯一进度槽（2358 槽0）的原始值，空槽返回 "" */
function slotValue() {
    var cur = "" + cm.getQuestProgress(2358, 0);
    if (cur == "undefined" || cur == "null") {
        cur = "";
    }
    return cur;
}

function isDone() {
    var cur = slotValue();
    if (cur == "211") {
        return true;                                   // 任务已集齐：三处全部锁定
    }
    return cur.indexOf(getLocationKey(cm.getPlayer().getMapId())) != -1;
}

function doneCount() {
    var cur = slotValue();
    if (cur == "211") {
        return 3;
    }
    var n = 0;
    for (var i = 1; i <= 3; i++) {
        if (cur.indexOf("" + i) != -1) {
            n++;
        }
    }
    return n;
}

function markDone() {
    var key = getLocationKey(cm.getPlayer().getMapId());
    var cur = slotValue();
    if (cur == "211") {
        return;                                        // 已完工
    }
    if (cur.indexOf(key) == -1) {
        cur += key;                                    // 追加本位置编号
    }
    if (cur.indexOf("1") != -1 && cur.indexOf("2") != -1 && cur.indexOf("3") != -1) {
        cur = "211";                                   // 三处集齐 → 交付值
    }
    cm.setQuestProgress(2358, 0, cur);
}
