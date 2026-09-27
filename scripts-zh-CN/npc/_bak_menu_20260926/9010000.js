/*
    冒险岛运营员（NPC 9010000）
    位置: 各城镇
    任务: 发放 10 条 / 交付 1 条
    玩家点选后交给 cm.startQuest / cm.completeQuest,条件是否满足由服务端回答。
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 10619, kind: 'end', dual: false, label: '暗影双刀-每日2倍增益！！' },
    { id: 10610, kind: 'start', dual: true, label: '暗影双刀达到20级！' },
    { id: 10611, kind: 'start', dual: true, label: '暗影双刀达到30级！' },
    { id: 10612, kind: 'start', dual: true, label: '暗影双刀达到40级！' },
    { id: 10613, kind: 'start', dual: true, label: '暗影双刀达到50级！' },
    { id: 10614, kind: 'start', dual: true, label: '暗影双刀达到60级！' },
    { id: 10615, kind: 'start', dual: true, label: '暗影双刀达到70级！' },
    { id: 10616, kind: 'start', dual: true, label: '暗影双刀达到80级！' },
    { id: 10617, kind: 'start', dual: true, label: '暗影双刀达到90级！' },
    { id: 10618, kind: 'start', dual: true, label: '暗影双刀达到100级！' },
    { id: 10619, kind: 'start', dual: false, label: '暗影双刀-每日2倍增益！！' },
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
                options.push('交付：' + pick.label);
            }
        } else if (!cm.isQuestStarted(pick.id) && !cm.isQuestCompleted(pick.id)) {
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
    cm.sendSimple('我是#p9010000#。你要办哪件事？\r\n\r\n#b' + dualMenuText(built.options));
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
            cm.sendOk('任务完成，辛苦了。');
        } else {
            cm.sendOk('看起来还差一些东西……条件满足之后再来找我。');
        }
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
        cm.sendNext('达到等级里程碑的双刀勇士，恭喜你。');
    } else {
        cm.sendOk('继续修炼吧，下一个里程碑在等着你。');
        cm.dispose();
    }
}
