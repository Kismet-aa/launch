/*
    身分不明的發信人（NPC 1057006）
    位置: 不站位:只通过猫头鹰送信(2350/2351)
    任务: 发放 2 条 / 交付 0 条
    玩家点选后交给 cm.startQuest / cm.completeQuest,条件已由菜单用 Quest.canStart/canComplete 先把关。
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2350, kind: 'start', dual: true, label: '暗影双刀 - 命运的刻印' },
    { id: 2351, kind: 'start', dual: true, label: '第一项任务 - 潜入' },
];

var duelMenuOpen = false;

/**
 * 自带一份 sendSimple 的选项文本生成 —— 服务端只加载 npc/<id>.js,没有前置 base,
 * NPC Base.js 里的 generateSelectionMenu 在这个服务端并不存在(项目里有 15 个脚本
 * 用了它却没定义,那些脚本一旦被点就会报错)。
 */
function dualMenuText(options) {
    var text = "";
    for (var i = 0; i < options.length; i++) {
        text += "#L" + i + "#" + options[i] + "#l\r\n";
    }
    return text;
}

/** 此刻真正可接/可交的任务;条件已由菜单用 Quest.canStart/canComplete 先把关。 */
/** 本 NPC 的编号（脚本文件名即 NPC ID）。 */
var kSelfNpcId = 1057006;

/**
 * 服务端判定"此刻真的能接"：等级 / 前置任务 / 物品 / NPC 条件全由 Quest.canStart 给出。
 * 注意 cm.startQuest 实际走的是 forceStart（跳过所有条件），所以必须在这里先把关。
 */
function dualCanAccept(qid) {
    try {
        var q = Java.type('org.gms.server.quest.Quest').getInstance(qid);
        return q != null && q.canStart(cm.getPlayer(), kSelfNpcId);
    } catch (e) {
        return false;
    }
}

/** 服务端判定"此刻真的能交"：cm.completeQuest 同样是 forceComplete（跳过条件）。 */
function dualCanTake(qid) {
    try {
        var q = Java.type('org.gms.server.quest.Quest').getInstance(qid);
        return q != null && q.canComplete(cm.getPlayer(), kSelfNpcId);
    } catch (e) {
        return false;
    }
}

function dualBuildMenu() {
    var options = [];
    var picks = [];
    for (var i = 0; i < duelPicks.length; i++) {
        var pick = duelPicks[i];
        if (pick.dual && cm.getPlayer().getSubJob() != 1) {
            continue;                                  // 双刀专属,别的职业不显示
        }
        if (pick.kind == 'end') {
            if (dualCanTake(pick.id)) {
                picks.push(pick);
                options.push('交付：' + pick.label);
            }
        } else if (dualCanAccept(pick.id)) {
            picks.push(pick);
            options.push('接取：' + pick.label);
        }
    }
    return { picks: picks, options: options };
}

function dualShowMenu() {
    duelMenuOpen = false;
    var built = dualBuildMenu();
    if (built.options.length == 0) {
        return false;                                  // 没得办,交给原脚本或客套话
    }
    duelPicks = built.picks;
    duelMenuOpen = true;
    cm.sendSimple('我是#p1057006#。你要办哪件事？\r\n\r\n#b' + dualMenuText(built.options));
    return true;
}

function dualPick(selection) {
    duelMenuOpen = false;                              // 对话结束,状态复位
    if (selection < 0 || selection >= duelPicks.length) {
        cm.dispose();
        return;
    }
    var pick = duelPicks[selection];
    if (pick.kind == 'end') {
        if (!dualCanTake(pick.id)) {
            cm.sendOk('还不能交付 —— 物品、等级或前置条件还没满足。');
            cm.dispose();
            return;
        }
        if (cm.completeQuest(pick.id)) {
            cm.sendOk('任务完成，辛苦了。');
        } else {
            cm.sendOk('看起来还差一些东西……条件满足之后再来找我。');
        }
    } else if (!dualCanAccept(pick.id)) {
        cm.sendOk('还不能接取 —— 等级、职业或前置条件还没满足。');
        cm.dispose();
        return;
    } else if (cm.startQuest(pick.id)) {
        cm.sendOk('任务已接下，路上小心。');
    } else {
        cm.sendOk('现在还不到时候 —— 等级、职业或前置任务还没满足。');
    }
    cm.dispose();
}

function start() {
    status = -1;
    duelMenuOpen = false;
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
        return;
    }
    if (mode == 0 && type > 0) {
        cm.dispose();
        return;
    }
    if (duelMenuOpen) {
        dualPick(selection);
        return;
    }
    if (mode == 1) {
        status++;
    } else {
        status--;
    }
    if (status == 0) {
        if (dualShowMenu()) {
            return;
        }
        cm.sendNext('（猫头鹰送来的信上只有一行字。）别忘了你曾经发誓要成为谁。');
    } else {
        cm.sendOk('我们一直在注视着你。');
        cm.dispose();
    }
}
