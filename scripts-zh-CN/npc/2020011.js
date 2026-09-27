
// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2372, kind: 'end', dual: true, label: '第八项任务 - 拜见' },
    { id: 2373, kind: 'end', dual: true, label: '艾瑞克的考验' },
    { id: 2373, kind: 'start', dual: true, label: '艾瑞克的考验' },
    { id: 2374, kind: 'start', dual: true, label: '艾瑞克的密信' },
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
var kSelfNpcId = 2020011;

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

/**
 * 交付台词（取自 gms-95 Quest.wz/Say.img 组1；本服务端只有中文数据，英文脚本同样使用中文台词）。
 * 转职任务（2363/2369/2374）无 Say 数据，台词取自任务脚本 end()。
 */
var dualEndLines = {
    2372: '你让我感觉既熟悉又陌生。你到底是谁？\r\n#L0##b我代表全体暗影双刀，来这里找你。#l\n#k\r\n\r\n暗影双刀……我知道你们。非常特别的飞侠……在憎恨的阴影中长大的人……你来找我有什么事吗？\r\n#L0##b我来找你，是想让你认可我们的存在。#l\n#k\r\n\r\n想得到我的认可……吗？……你们不是和正统继承人达克鲁一向势不两立吗？让我怎么能认可你们呢？\r\n#L0##b这一切全都是因为误会。我们决定开拓新的未来。反对达克鲁的事情，现在已经画上了休止符。所有的误会都已经解开。#l\n#k\r\n\r\n新的未来……有意思。好吧，我给你一个机会。',
    2373: '你做到了。看来我只能认可你的努力和意志了。雪姬……她好像培养了一群了不起的人才。好吧。我在此正式认可你和暗影双刀。但是请不要过分自满。'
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
    cm.sendSimple('我是#p2020011#。你要办哪件事？\r\n\r\n#b' + dualMenuText(built.options));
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
        if (pick.id == 2363 && cm.getPlayer().getSubJob() == 1) {
            // 转职任务：物品消耗由下面的 Quest.complete（Act 组1）负责，这里补转职与经验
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
            cm.sendOk(dualEndLines[pick.id] || '任务完成，辛苦了。');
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

status = -1;
var job;
var sel;
actionx = {"Mental": false, "Physical": false};

function start() {
    var jobBase = parseInt(cm.getJobId() / 100);
    var jobStyle = 4;
    // 三转（70级 + job%10==0）优先走原生转职对话；其余情况先提供双刀任务菜单。
    if (!(cm.getPlayer().getLevel() >= 70 && jobBase == jobStyle && cm.getJobId() % 10 == 0) && dualShowMenu()) {
        return;
    }
    if (!(cm.getPlayer().getLevel() >= 70 && jobBase == jobStyle && cm.getJobId() % 10 == 0)) {
        if (cm.getPlayer().getLevel() >= 50 && jobBase % 10 == jobStyle) {
            status++;
            action(1, 0, 1);
            return;
        }

        cm.sendNext("你好。");
        cm.dispose();
        return;
    }
    if (cm.haveItem(4031058)) {
        actionx["Mental"] = true;
    } else if (cm.haveItem(4031057)) {
        actionx["Physical"] = true;
    }
    cm.sendSimple("你需要我做什么吗？#b" + (cm.getJobId() % 10 == 0 ? "\r\n#L0#我想进行第三次职业转职。" : "") + "\r\n#L1#请允许我进行扎昆地牢任务。");
}

function action(mode, type, selection) {
    if (duelMenuOpen) {
        return dualPick(selection);
    }
    status++;
    if (mode == 0 && type == 0) {
        status -= 2;
    } else if (mode != 1 || (status > 2 && !actionx["Mental"]) || status > 3) {
        if (mode == 0 && type == 1) {
            cm.sendNext("下定决心。");
        }
        cm.dispose();
        return;
    }
    if (actionx["Mental"]) {
        if (status == 0) {
            cm.sendNext("做得好，完成了测试的智力部分。你明智地回答了所有问题。我必须说，你展现出的智慧水平让我印象深刻。在我们进行下一步之前，请先把项链交给我。");
        } else if (status == 1) {
            cm.sendYesNo("好的！现在，通过我，你将变成一个更加强大的冒险家。在这之前，请确保你的SP已经被充分使用了，你需要至少使用到70级之前获得的所有SP来进行第三次职业转职。哦，还有，由于你已经在第二次职业转职时选择了你的职业方向，所以在第三次职业转职时就不需要再次选择了。你现在要进行转职吗？");
        } else if (status == 2) {
            if (cm.getPlayer().getRemainingSp() > 0) {
                if (cm.getPlayer().getRemainingSp() > (cm.getLevel() - 70) * 3) {
                    cm.sendNext("请在继续之前使用你所有的SP。");
                    cm.dispose();
                    return;
                }
            }
            if (cm.getJobId() % 10 == 0) {
                cm.gainItem(4031058, -1);
                cm.changeJobById(cm.getJobId() + 1);
                cm.getPlayer().removePartyQuestItem("JBQ");
            }

            if (Math.floor(cm.getJobId() / 10) == 41) {
                cm.sendNext("你已经正式被封为#b无影人#k。这本技能书为无影人引入了一系列新的攻击技能，利用影子进行复制和替代，包括#b金钱攻击#k（用金币代替MP，并根据投掷的金币数量对怪物造成伤害）和#b影分身#k（创建一个模仿每一个动作的影子，使无影人能够像两个隐士一样攻击怪物）。利用这些技能来对抗以前可能难以征服的怪物。");
            } else {
                cm.sendNext("你已经正式被任命为#b独行客#k。技能书中的新技能之一是#b分身术#k，你可以召唤其他强盗一起攻击多个怪物。独行客还可以利用游戏币进行多种操作，从攻击怪物（#b金钱炸弹#k，将地面上的游戏币引爆）到自我防御（#b金钱护盾#k，减少武器伤害）。");
            }

        } else if (status == 3) {
            cm.sendNextPrev("我也给了你一些SP和AP；这应该能让你开始了。你现在确实成为了一个强大的盗贼。不过要记住，现实世界将等待着你，那里会有更艰难的障碍需要克服。当你觉得自己无法训练自己达到更高的境界时，那时候，只有那时候，来找我。我会在这里等着。");
        }
    } else if (actionx["Physical"]) {
        if (status == 0) {
            cm.sendNext("完成了测试的体能部分，做得很棒。我知道你能做到。现在你已经通过了测试的前半部分，接下来是后半部分。请先把项链给我。");
        } else if (status == 1) {
            if (cm.haveItem(4031057)) {
                cm.gainItem(4031057, -1);
                cm.getPlayer().setPartyQuestItemObtained("JBQ");
            }
            cm.sendNextPrev("这是测试的第二部分。这个测试将决定你是否足够聪明，可以迈向伟大的下一步。在奥西利亚大陆的雪原深处，有一片被白雪覆盖的黑暗区域，被称为圣地，即使怪物也无法靠近。在这个区域的中心，有一块被称为圣石的巨大石头。你需要献上一件特殊的物品作为祭品，然后圣石将在当场测试你的智慧。");
        } else if (status == 2) {
            cm.sendNextPrev("你需要诚实而坚定地回答每一个问题。如果你能正确回答所有问题，那么圣石将正式接受你，并交给你#b#t4031058##k。把项链拿回来，我会帮助你迈向下一步。祝你好运。");
        }
    } else if (cm.getPlayer().gotPartyQuestItem("JB3") && selection == 0) {
        cm.sendNext("去，和#b#p1052001#对话，然后给我带来#b#t4031057#。");
        cm.dispose();
    } else if (cm.getPlayer().gotPartyQuestItem("JBQ") && selection == 0) {
        cm.sendNext("去，和#b#p2030006#对话#k，然后给我带来#b#t4031058##k。");
        cm.dispose();
    } else {
        if (sel == undefined) {
            sel = selection;
        }
        if (sel == 0) {
            if (cm.getPlayer().getLevel() >= 70 && cm.getJobId() % 10 == 0) {
                if (status == 0) {
                    cm.sendYesNo("欢迎。我是#b#p2020011##k，所有盗贼的首领，愿意分享我的街头知识和艰难生活给那些愿意倾听的人。你似乎已经准备好迈出这一步，准备好迎接第三职业转职的挑战。太多的盗贼来来去去，无法达到第三职业转职的标准。你呢？你准备好接受考验，进行第三职业转职了吗？");
                } else if (status == 1) {
                    cm.getPlayer().setPartyQuestItemObtained("JB3");
                    cm.sendNext("好的。你将接受盗贼的两个重要方面的测试：力量和智慧。我现在会向你解释测试的物理部分。还记得在废弃都市的#b#p1052001##k吗？去找他，他会告诉你测试的第一部分的细节。请完成任务，并从#p1052001#那里得到#b#t4031057##k。");
                } else if (status == 2) {
                    cm.sendNextPrev("测试的心理部分只能在你通过了测试的身体部分之后才能开始。#b#t4031057##k 将证明你确实通过了测试。我会提前告诉#b#p1052001##k你要前往那里，所以做好准备。这不会很容易，但我对你有着最大的信心。祝你好运。");
                }
            }
        } else {
            if (cm.getPlayer().getLevel() >= 50) {
                cm.sendOk("首领居住委员会授予你#b特许#k，让你成为#r反击扎昆的团队的一部分#k。祝你前程似锦。");
                if (!(cm.isQuestStarted(100200) || cm.isQuestCompleted(100200))) {
                    cm.startQuest(100200);
                }
                const GameConfig = Java.type('org.gms.config.GameConfig');
                if (GameConfig.getServerBoolean("use_enable_solo_expeditions") && !cm.isQuestCompleted(100201)) {
                    cm.completeQuest(100201);
                }
            } else {
                cm.sendOk("你现在还太弱，无法成为#r反击扎昆小队#k的一员。请至少达到#b50级#k后再来找我。");
            }
            cm.dispose();
        }
    }
}