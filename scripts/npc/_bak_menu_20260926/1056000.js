/*
    Snowlily (NPC 1056000)
    Where: Secret Flower Garden, Snowlily's room (103050101)
    Quests: gives 4 / takes 5
    A selection goes to cm.startQuest / cm.completeQuest; whether the requirements are met is the server answering.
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
        cm.sendNext('(She watches you as if waiting for an answer.) The twin blades are not a weapon. They are a conviction.');
    } else {
        cm.sendOk('You still have something left undone.');
        cm.dispose();
    }
}
