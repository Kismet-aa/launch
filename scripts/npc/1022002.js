/*
    Magee (NPC 1022002)
    Where: 102000000
    Quests: gives 0 / takes 1
    A selection goes to cm.startQuest / cm.completeQuest; the menu gates them through Quest.canStart/canComplete first.
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2368, kind: 'end', dual: true, label: 'The Witness with the Key' },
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
var kSelfNpcId = 1022002;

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
    2368: '有什么事吗？如果不是什么重要的事情，请不要来妨碍我冥想。\r\n#L0##b我有件事想问你。#l\n#k\r\n\r\n问题？希望你问得简单一点。\r\n#L0##b你知道先代黑暗领主的事情吗？#l\n#k\r\n\r\n先代黑暗领主？你是谁，为什么要问我这些？你到底是什么人……\r\n#L0##b我是受他的女儿之托而来。#l\n#k\r\n\r\n他的女儿……好吧，我就把我知道的告诉你吧。但是我知道的不一定就是事实，因为连我也不知道那天的真相。\r\n#L0##b明白。#l\n#k\r\n\r\n当时，为了封印醒来的魔王蝙蝠怪，我和崔斯坦一起出发前往被诅咒的寺院，并向崔斯坦的好友先代黑暗领主发出了求助的信息。但是在经过火焰之地的时候，我们遭到了凶恶的野猪们的袭击，被拖了很长的时间。等我们赶到被诅咒的寺院的时候，看到先代黑暗领主的尸体躺在地上，旁边站着一个拿着剑的浑身是血的少年。我知道的只是这些。\r\n\r\n不知道到底发生了什么事，少年一言不发，只说自己叫“阵”之后，就抱着先代黑暗领主的身体消失了。那是我最后一次见到他们。在那之后，就再也没有听到过少年和先代黑暗领主的消息。后来，特里斯坦封印了魔王蝙蝠怪，但自己也牺牲了。人们只记住了特里斯坦。我知道的已经全部告诉你了。你回去吧。我很累……如果你还有话说，就和那个叫女儿的人说吧。'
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
    cm.sendSimple('I am #p1022002#. What will it be?\r\n\r\n#b' + dualMenuText(built.options));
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
        cm.sendNext('(Magee polishes his glasses and looks up.) About those twin blades... I did see something.');
    } else {
        cm.sendOk('I wrote down everything I saw.');
        cm.dispose();
    }
}
