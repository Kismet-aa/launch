/*
    红雅（NPC 1057001）
    位置: 废都 103000000
    任务: 发放 13 条 / 交付 13 条
    玩家点选后交给 cm.startQuest / cm.completeQuest,条件是否满足由服务端回答。
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2351, kind: 'end', dual: true, label: '第一项任务 - 潜入' },
    { id: 2352, kind: 'end', dual: true, label: '第二项任务 - 信任' },
    { id: 2355, kind: 'end', dual: true, label: '第四项任务 - 双面间谍' },
    { id: 2356, kind: 'end', dual: true, label: '对可疑之人的调查' },
    { id: 2358, kind: 'end', dual: true, label: '第五项任务 - 捏造' },
    { id: 2359, kind: 'end', dual: true, label: '第六项任务 - 清除痕迹' },
    { id: 2378, kind: 'end', dual: true, label: '第六项任务 - 清除痕迹2' },
    { id: 2379, kind: 'end', dual: true, label: '第六项任务 - 清除痕迹3' },
    { id: 2380, kind: 'end', dual: true, label: '第六项任务 - 清除痕迹4' },
    { id: 2383, kind: 'end', dual: true, label: '听听权达开的意见' },
    { id: 2384, kind: 'end', dual: true, label: '让幽灵沉睡' },
    { id: 2385, kind: 'end', dual: true, label: '滋补用的三眼章鱼' },
    { id: 2386, kind: 'end', dual: true, label: '熬制补药' },
    { id: 2352, kind: 'start', dual: true, label: '第二项任务 - 信任' },
    { id: 2354, kind: 'start', dual: true, label: '第三项任务 - 调查' },
    { id: 2355, kind: 'start', dual: true, label: '第四项任务 - 双面间谍' },
    { id: 2357, kind: 'start', dual: true, label: '伪造的痕迹' },
    { id: 2358, kind: 'start', dual: true, label: '第五项任务 - 捏造' },
    { id: 2359, kind: 'start', dual: true, label: '第六项任务 - 清除痕迹' },
    { id: 2360, kind: 'start', dual: true, label: '西瓦的故事' },
    { id: 2378, kind: 'start', dual: true, label: '第六项任务 - 清除痕迹2' },
    { id: 2379, kind: 'start', dual: true, label: '第六项任务 - 清除痕迹3' },
    { id: 2380, kind: 'start', dual: true, label: '第六项任务 - 清除痕迹4' },
    { id: 2384, kind: 'start', dual: true, label: '让幽灵沉睡' },
    { id: 2385, kind: 'start', dual: true, label: '滋补用的三眼章鱼' },
    { id: 2386, kind: 'start', dual: true, label: '熬制补药' },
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
    cm.sendSimple('我是#p1057001#。你要办哪件事？\r\n\r\n#b' + dualMenuText(built.options));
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
        cm.sendNext('（她把声音压得很低。）双刀的影子在废都里到处都是，我们得小心行事。');
    } else {
        cm.sendOk('有事就直说，别在人多的地方耽搁。');
        cm.dispose();
    }
}
