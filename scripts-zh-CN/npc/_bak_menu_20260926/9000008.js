
// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2382, kind: 'end', dual: true, label: '听听后街吉姆的意见' },
    { id: 2368, kind: 'start', dual: true, label: '拿着钥匙的目击者' },
    { id: 2383, kind: 'start', dual: true, label: '听听权达开的意见' },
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
    cm.sendSimple('我是#p9000008#。你要办哪件事？\r\n\r\n#b' + dualMenuText(built.options));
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
// ---- dual-blade quest menu (injected by the port) ----
/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
		       Matthias Butz <matze@odinms.de>
		       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation version 3 as published by
    the Free Software Foundation. You may not use, modify or distribute
    this program under any other version of the GNU Affero General Public
    License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

function start() {
    if (dualShowMenu()) {
        return;
    }
    cm.sendOk("如果你有一个想要打开的锁定的盒子，把它带给我。");
    cm.dispose();
}
function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
        return;
    }
    if (duelMenuOpen) {
        return dualPick(selection);
    }
    cm.dispose();
}
