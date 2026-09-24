/*
    Maple Administrator (NPC 9010000)
    Where: every town
    Quests: gives 10 / takes 1
    A selection goes to cm.startQuest / cm.completeQuest; whether the requirements are met is the server answering.
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 10619, kind: 'end', dual: false, label: 'Dual Blade - Daily 2x Buff!' },
    { id: 10610, kind: 'start', dual: true, label: 'Dual Blade reaches level 20!' },
    { id: 10611, kind: 'start', dual: true, label: 'Dual Blade reaches level 30!' },
    { id: 10612, kind: 'start', dual: true, label: 'Dual Blade reaches level 40!' },
    { id: 10613, kind: 'start', dual: true, label: 'Dual Blade reaches level 50!' },
    { id: 10614, kind: 'start', dual: true, label: 'Dual Blade reaches level 60!' },
    { id: 10615, kind: 'start', dual: true, label: 'Dual Blade reaches level 70!' },
    { id: 10616, kind: 'start', dual: true, label: 'Dual Blade reaches level 80!' },
    { id: 10617, kind: 'start', dual: true, label: 'Dual Blade reaches level 90!' },
    { id: 10618, kind: 'start', dual: true, label: 'Dual Blade reaches level 100!' },
    { id: 10619, kind: 'start', dual: false, label: 'Dual Blade - Daily 2x Buff!' },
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
function dualBuildMenu() {
    var options = [];
    var picks = [];
    for (var i = 0; i < duelPicks.length; i++) {
        var pick = duelPicks[i];
        if (pick.dual && cm.getPlayer().getSubJob() != 1) {
            continue;                                  // 双刀专属,别的职业不显示
        }
        if (pick.kind == 'end') {
            if (cm.isQuestStarted(pick.id)) {
                picks.push(pick);
                options.push('Hand in: ' + pick.label);
            }
        } else if (!cm.isQuestStarted(pick.id) && !cm.isQuestCompleted(pick.id)) {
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
    cm.sendSimple('I am #p9010000#. What will it be?\r\n\r\n#b' + dualMenuText(built.options));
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
        if (cm.completeQuest(pick.id)) {
            cm.sendOk('Quest complete. Well done.');
        } else {
            cm.sendOk('Something is still missing... come back once you have it.');
        }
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
        cm.sendNext('Congratulations, Dual Blade, on reaching another level milestone.');
    } else {
        cm.sendOk('Keep training. The next milestone is waiting.');
        cm.dispose();
    }
}
