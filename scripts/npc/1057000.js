/*
    Siba (NPC 1057000)
    Where: Secret Flower Garden, lower floor (103050200)
    Quests: gives 2 / takes 1
    A selection goes to cm.startQuest / cm.completeQuest; the menu gates them through Quest.canStart/canComplete first.
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2360, kind: 'end', dual: true, label: 'Siva\'s Story' },
    { id: 2361, kind: 'start', dual: true, label: 'Yeonwoo\'s Story' },
    { id: 2367, kind: 'start', dual: true, label: 'Quest 7 - The Witness' },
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

/** 此刻真正可接/可交的任务;条件是否满足由服务端回答。 */
/** This NPC's id (the script file is named after it). */
var kSelfNpcId = 1057000;

/**
 * Server-side check "can this quest be accepted right now" (level / prerequisite / item / NPC).
 * NOTE: cm.startQuest actually calls forceStart (skips every requirement), so the gate must be here.
 */
function dualCanAccept(qid) {
    try {
        var q = Java.type('org.gms.server.quest.Quest').getInstance(qid);
        return q != null && q.canStart(cm.getPlayer(), kSelfNpcId);
    } catch (e) {
        return false;
    }
}

/** Server-side check "can this quest be handed in right now" (cm.completeQuest is forceComplete too). */
function dualCanTake(qid) {
    try {
        var q = Java.type('org.gms.server.quest.Quest').getInstance(qid);
        return q != null && q.canComplete(cm.getPlayer(), kSelfNpcId);
    } catch (e) {
        return false;
    }
}

/**
 * 交付台词（取自 gms-95 Quest.wz/Say.img 组1；本服务端只有中文数据，英文脚本同样使用中文台词）。
 * 转职任务（2363/2369/2374）无 Say 数据，台词取自任务脚本 end()。
 */
var dualEndLines = {
    2360: '哦，欢迎光临。我收到了红雅的消息。但是你怎么看起来这么弱啊？你叫#b#h0##k，对吧？我也听说了一些关于你的事情。身手很不错嘛。好的～我来简单介绍一下。\r\n\r\n首先我来介绍一下我们暗影双刀。我们是为了实现雪姬小姐的意志而聚集起来的一群人。达克鲁的所作所为太猖狂了。他成为黑暗领主的过程也充满了谜团。所有的事情都遮盖着一层纱……\r\n雪姬小姐认为是阵，他……啊！那是达克鲁的真名，是他暗杀了现代黑暗领主。所有的证据都指向他。\r\n\r\n所以我们认为阵没有资格成为废都的主人。我们所做的事情，就是为了改变这一切，夺回黑暗领主的位置，为先代黑暗领主报仇雪恨。\r\n\r\n所以我们把自己推到了悬崖边上，放下了盾牌，拿起了剑。虽然我们的每一天都很痛苦，没有人理解我们，但实现我们的正义的日子很快就要到来了。\r\n\r\n我好像太激动了。我想说的就是这些。其余的你去听延友的介绍吧。#b延友#k在上层，你上去看看吧。'
};

/**
 * 正常完成任务（替代 cm.completeQuest / forceComplete）：
 *   cm.completeQuest 只改任务状态（不执行 Act、不跑脚本）→ 菜单交付是"假完成"，拿不到奖励，
 *   有 endscript 的转职任务也不会转职。这里走 Quest.complete：过 canComplete 后执行 Act 组1
 *   （发经验/物品、扣除物品）。转职任务由调用方先内联转职，物品消耗仍由 Act 负责。
 * 返回 0=成功，-1=失败。
 */
function dualCompleteQuest(qid) {
    try {
        var Quest = Java.type('org.gms.server.quest.Quest');
        Quest.getInstance(qid).complete(cm.getPlayer(), kSelfNpcId);
        return 0;
    } catch (e) {
        return -1;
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
                options.push('Hand in: ' + pick.label);
            }
        } else if (dualCanAccept(pick.id)) {
            picks.push(pick);
            options.push('Accept: ' + pick.label);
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
    cm.sendSimple('I am #p1057000#. What will it be?\r\n\r\n#b' + dualMenuText(built.options));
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
            cm.sendOk('Cannot hand in yet - item, level or prerequisite requirements are not met.');
            cm.dispose();
            return;
        }
        if (pick.id == 2363 && cm.getPlayer().getSubJob() == 1) {
            // advancement quest: item consumption is handled by Quest.complete (Act group 1)
            cm.changeJobById(430);
            cm.gainExp(5000);
        } else if (pick.id == 2369 && cm.getPlayer().getSubJob() == 1) {
            cm.changeJobById(431);
            cm.gainExp(10000);
        } else if (pick.id == 2374 && cm.getPlayer().getSubJob() == 1) {
            cm.changeJobById(432);
            cm.gainExp(30000);
        }
        if (dualCompleteQuest(pick.id) == 0) {
            cm.sendOk(dualEndLines[pick.id] || 'Quest complete. Well done.');
        } else {
            cm.sendOk('Looks like something is still missing... come back once the requirements are met.');
        }
    } else if (!dualCanAccept(pick.id)) {
        cm.sendOk('Cannot accept yet - level, job or prerequisite requirements are not met.');
        cm.dispose();
        return;
    } else if (cm.startQuest(pick.id)) {
        cm.sendOk('Quest accepted. Take care out there.');
    } else {
        cm.sendOk('Not yet -- level, job or prerequisite quests are still missing.');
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
        cm.sendNext('Welcome to Secret Flower Garden. The path of the twin blades is a hard one, and you have come far already.');
    } else {
        cm.sendOk('Whatever needs doing, it is here.');
        cm.dispose();
    }
}
