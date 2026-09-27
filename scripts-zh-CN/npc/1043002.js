/*
 空墙（NPC 1043002）——「第五项任务 - 捏造」(2358) 张贴海报
 95 版还原 + 完成后锁定：
   1. 任务 2358 进行中才响应；否则无动作
   2. 本位置已记录（或任务已集齐）→ 提示"已经贴过了"，不再响应
   3. 确认后把本位置编号追加到【唯一进度槽：2358 槽0】
      —— 严禁写其它槽：服务端会把任务所有槽拼接后发给客户端，
         客户端拿本地条件 "211" 逐段校验；多写槽会污染进度串，
         导致任务永远显示"进行中"、无法交付。
   4. 三处 1/2/3 集齐 → 槽0 改为 "211"（= 2358 交付条件）
   5. 提示"海报贴好了。（n/3）"
 位置：售票处=1、废弃工地(本服用南方工地 103010000)=2、酒吧=3
*/

/* 诊断日志（对照点：证明 NPC 脚本系统正常） */
function hlog(msg) {
    try {
        var FileWriter = Java.type('java.io.FileWriter');
        var fw = new FileWriter('F:\\beidou083\\_hongya_debug.log', true);
        fw.write('[' + new Date().toString() + '] [空墙] ' + msg + '\r\n');
        fw.close();
    } catch (e) {
    }
}

function start() {
    hlog('start() 触发 | map=' + cm.getPlayer().getMapId() + ' | 2358进行中=' + cm.isQuestStarted(2358));
    if (!cm.isQuestStarted(2358)) {
        cm.dispose();
        return;
    }
    if (slotValue() == "211") {
        // 已集齐：重写同值一次，触发服务端把进度串 "211" 下发给客户端（幂等，无副作用）
        cm.setQuestProgress(2358, 0, "211");
        cm.sendOk("这里已经贴过海报了。");
        cm.dispose();
        return;
    }
    if (isDone()) {
        cm.sendOk("这里已经贴过海报了。");
        cm.dispose();
        return;
    }
    cm.sendYesNo("这里有一面空墙，要在这里贴一张海报吗？");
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
    cm.sendOk("海报贴好了。（" + doneCount() + "/3）");
    cm.dispose();
}

function getLocationKey(mapId) {
    // 95 原版"位置2"为 103010100(废弃工地)；本服无此图，由 103010000(南方工地) 承载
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
