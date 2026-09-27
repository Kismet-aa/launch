/*
    Snowlily (NPC 1056000)
    Where: Secret Flower Garden, Snowlily's room (103050101)
    Quests: gives 4 / takes 5
    A selection goes to cm.startQuest / cm.completeQuest; the menu gates them through Quest.canStart/canComplete first.
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2362, kind: 'end', dual: true, label: 'Meet Lady Snowlily' },
    { id: 2363, kind: 'end', dual: true, label: 'Dual Blade - Hour of Awakening' },
    { id: 2367, kind: 'end', dual: true, label: 'Quest 7 - The Witness' },
    { id: 2369, kind: 'end', dual: true, label: 'Dual Blade - Dakru\'s Diary' },
    { id: 2374, kind: 'end', dual: true, label: 'Eric\'s Sealed Letter' },
    { id: 2363, kind: 'start', dual: true, label: 'Dual Blade - Hour of Awakening' },
    { id: 2364, kind: 'start', dual: true, label: 'The Owl Suri' },
    { id: 2369, kind: 'start', dual: true, label: 'Dual Blade - Dakru\'s Diary' },
    { id: 2372, kind: 'start', dual: true, label: 'Quest 8 - The Meeting' },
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
var kSelfNpcId = 1056000;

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
    2362: '你终于来啦，#b#h0##k。我正在等你。这段时间，我经常听到你的事情。能够见到你，真让人激动。让你大老远地过来，真是辛苦了。我对你抱有很高的期待。希望你作为暗影双刀，能够更加努力。',
    2363: '（雪姬凝视着慧眼中流转的光芒。）时机已到。你愿意彻底觉醒为#b暗影双刀#k吗？\r\n\r\n恭喜你，见习刀客。从今往后，双刀将与你的命运同在。',
    2367: '听说这次的任务交给你负责。找到目击者了吗？\r\n#L0##b我去问了问勇士部落的麦吉。听说他和先代黑暗领主的好朋友崔斯坦关系很好，说不定知道什么有关先代黑暗领主的事情。#l\n#k\r\n\r\n是的，很有可能。\r\n#L0##b你从他那里打听到什么没有？ 他说先代黑暗领主接到了崔斯坦的邀请，和他一起到被诅咒的寺院封印魔王蝙蝠怪。但是他和崔斯坦走散了，当麦吉和崔斯坦到达的时候，看到的是先代黑暗领主冰冷的尸体。#l\n#k\r\n\r\n这么说，他什么都没看见？\r\n#L0##b他们在那里…看到了那个人，浑身都是血…#l\n#k\r\n\r\n他是谁…\r\n#L0##b他们说看见一个名字叫"阵"的少年站在那里#l\n#k\r\n\r\n果然…是他! 这一切的悲剧,都是从他开始的。既然找到了目击者，时候终于到了，我报仇的时候…\r\n\r\n我想……我想一个人待一会儿。你先回去吧。',
    2369: '你带回了达克鲁的日记。里面记载着双刀客的真谛——现在，接受进阶吧。\r\n\r\n恭喜你，双刀客。你的双刀之路愈发稳固。',
    2374: '（艾瑞克审视着你手中的密信。）密信上沾染了黑暗之力……你已准备好成为双刀侠了。\r\n\r\n恭喜你，双刀侠。你的双刀已能撕裂黑暗。'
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
    cm.sendSimple('I am #p1056000#. What will it be?\r\n\r\n#b' + dualMenuText(built.options));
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
            cm.gainItem(1342000, 1);   // 95's q2363e grants the Dual Blade "Nameless Sword"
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
        cm.sendNext('(She watches you as if waiting for an answer.) The twin blades are not a weapon. They are a conviction.');
    } else {
        cm.sendOk('You still have something left undone.');
        cm.dispose();
    }
}
