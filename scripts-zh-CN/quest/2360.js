/*
 2360 西瓦的故事 —— 接取后由任务脚本接管（屏3 + 确定 → 传送）

 为什么走这条路（日志实证）：
   - 点红雅的面谈路径被客户端"进行中任务提示框"完全拦截（红雅脚本从未被执行）
   - 而"接取（点灯泡【接受】）"的 QUEST_ACTION 通道每次都成功进入本脚本
   - 且脚本发出的【确定】框，点击后回调会经由
     NPCMoreTalkHandler → c.getQM() != null → QuestScriptManager.start(c, action, lastMsg, sel)
     回到本脚本 → 此时执行 warp 即可完成传送

 流程：
   1. 点灯泡【接受】→ 本脚本初始调用（sel=0）
   2. forceStartQuest 接取 → 立即弹出"屏3 +【确定】"
   3. 点【确定】→ 回调 → cm.warp(103050200) 传送飞花院下层
*/
var status = -1;
var lastSendTime = 0;          // 最近一次发送对话框的时间（毫秒）
var THROTTLE_MS = 300;         // 毫秒级重复包过滤

/* 诊断日志：F:\beidou083\_q2360_debug.log */
function tlog(msg) {
    try {
        var FileWriter = Java.type('java.io.FileWriter');
        var fw = new FileWriter('F:\\beidou083\\_q2360_debug.log', true);
        fw.write('[' + new Date().getTime() + '] ' + msg + '\r\n');
        fw.close();
    } catch (e) {
        // 日志失败不影响主流程
    }
}

function start(mode, type, selection) {
    var now = new Date().getTime();
    var delta = (lastSendTime > 0) ? (now - lastSendTime) : -1;
    tlog('start: mode=' + mode + ' type=' + type + ' sel=' + selection
        + ' status(before)=' + status + ' Δ=' + delta + 'ms');

    // 毫秒级重复包过滤（初始调用不拦）
    if (selection != 0 && lastSendTime > 0 && delta >= 0 && delta < THROTTLE_MS) {
        lastSendTime = now;
        tlog('  -> 重复包忽略（Δ=' + delta + 'ms）');
        return;
    }

    if (mode == -1) {
        qm.dispose();
        return;
    }
    if (mode == 0 && type > 0) {
        qm.dispose();
        return;
    }

    if (status == -1) {
        // 初始调用（点灯泡【接受】）：接取任务 2360
        qm.forceStartQuest();
        tlog('forceStartQuest(2360) 完成');
        status = 0;
    }

    if (status == 0) {
        // 屏3（"确定"框）：等待玩家点击后传送
        qm.setQuestProgress(2360, 0, "1");     // 屏3已展示标记（2360 无 infoex 校验，安全）
        lastSendTime = new Date().getTime();
        status = 1;
        tlog('  -> 发送屏3（确定框），等待【确定】传送');
        qm.sendOk('我来把你送过去。详细的情况，你去问飞花院的#b西瓦#k吧。他是传说中的人物，据说会破坏掉碰到的一切东西。');
        return;                                 // 不 dispose：等待【确定】回调
    }

    if (status == 1) {
        // 玩家点了【确定】→ 传送飞花院下层
        if (mode == 1) {
            tlog('  -> 收到【确定】→ warp(103050200)');
            qm.warp(103050200);
        } else {
            tlog('  -> 未确认（mode=' + mode + '），不传送');
        }
        qm.dispose();
        return;
    }

    qm.dispose();
}
