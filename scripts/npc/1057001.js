/*
    Hong-a (NPC 1057001)
    Where: Kerning City (103000000)
    Quests: gives 13 / takes 13
    A selection goes to cm.startQuest / cm.completeQuest; the menu gates them through Quest.canStart/canComplete first.
*/
var status = -1;

// 由数据算出:这个 NPC 的发放/交付任务(Check.img 组 0 = 发放,组 1 = 交付)。
var duelPicks = [
    { id: 2351, kind: 'end', dual: true, label: 'Quest 1 - Infiltration' },
    { id: 2352, kind: 'end', dual: true, label: 'Quest 2 - Trust' },
    { id: 2355, kind: 'end', dual: true, label: 'Quest 4 - Double Agent' },
    { id: 2356, kind: 'end', dual: true, label: 'Investigate the Suspicious' },
    { id: 2358, kind: 'end', dual: true, label: 'Quest 5 - Fabrication' },
    { id: 2359, kind: 'end', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2378, kind: 'end', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2379, kind: 'end', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2380, kind: 'end', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2383, kind: 'end', dual: true, label: 'Hear Kwon\'s Opinion' },
    { id: 2384, kind: 'end', dual: true, label: 'Lay the Ghost to Rest' },
    { id: 2385, kind: 'end', dual: true, label: 'Three-Eyed Octopus for the Tonic' },
    { id: 2386, kind: 'end', dual: true, label: 'Brewing the Tonic' },
    { id: 2352, kind: 'start', dual: true, label: 'Quest 2 - Trust' },
    { id: 2354, kind: 'start', dual: true, label: 'Quest 3 - Investigation' },
    { id: 2355, kind: 'start', dual: true, label: 'Quest 4 - Double Agent' },
    { id: 2357, kind: 'start', dual: true, label: 'Forged Traces' },
    { id: 2358, kind: 'start', dual: true, label: 'Quest 5 - Fabrication' },
    { id: 2359, kind: 'start', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2360, kind: 'start', dual: true, label: 'Siva\'s Story' },
    { id: 2378, kind: 'start', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2379, kind: 'start', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2380, kind: 'start', dual: true, label: 'Quest 6 - Cover the Trail' },
    { id: 2384, kind: 'start', dual: true, label: 'Lay the Ghost to Rest' },
    { id: 2385, kind: 'start', dual: true, label: 'Three-Eyed Octopus for the Tonic' },
    { id: 2386, kind: 'start', dual: true, label: 'Brewing the Tonic' },
];

var duelMenuOpen = false;

/**
 * Legacy dual-blade safety net: fix quest progress slots required by hand-in conditions.
 * Those values were supposed to be written by the job advancement action or flow scripts
 * but were never recorded, so Quest.canComplete's infoex comparison never matched.
 * Repaired at dialogue time.
 * Slot semantics (Character.setQuestProgress): when the 2nd argument equals the quest's
 * infoNumber, the value is stored in THAT quest's slot 0. Quest 2351's infoNumber is 7635,
 * so it must be (2351, 7635, "1"); (2351, 0, "x") would write 2351's own slot 0 and could
 * never match the hand-in check (which reads quest 7635, slot 0).
 * Quest 2358 (Quest 5 - Fabrication) is intentionally NOT repaired here: its progress must be
 * written by the three real poster/bomb locations, otherwise talking to Hong-a would allow an
 * instant hand-in and skip the whole quest flow.
 */
function dualFixProgress() {
    if (cm.getPlayer().getSubJob() != 1) {
        return;
    }
    if (cm.getJobId() < 400) {
        return;
    }
    if (cm.isQuestStarted(2351)) {
        cm.setQuestProgress(2351, 7635, "1");  // Quest 1 - Infiltration: disguise succeeded
    }
}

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
var kSelfNpcId = 1057001;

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
    2351: '看你现在的样子，潜入任务一定成功了吧？没想到这么简单。但是……嗯……达克鲁果然不好对付。他好像没有把所有的东西都教给你。他好像没传授你几项技能。\r\n\r\n不过没关系。他虽然有点怀疑你，但还是让你转了职，说明他还无法确认。虽然不算完美，但这样可以说取得了成功。为了纪念你成功地完成第一项任务，我送你一件礼物。\r\n\r\n从现在开始，才是你真正的任务。你要暂时以飞侠的身份活动，搜集达克鲁和飞侠们的动态。时机成熟之后，雪姬小姐会找你的。在这之前，你一定要彻底地隐藏自己的身份，和其他飞侠那样行动。你知道我说的是什么意思吧？',
    2352: '怎么样，#b#h0##k？获得达克鲁的信任了吗？\r\n#L0##b不知道，好像对我的印象好了一点。#l\n#k\r\n\r\n是吧？很好，这次的任务就到此结束。过于表现自己可能也会露出马脚，一定要注意。\r\n\r\n下一个任务最好等你达到12级之后再做。在那之前，一定要像现在一样，尽量不要引人注目……要经常注意有没有人跟踪。',
    2355: '呵呵呵……那个愚蠢的艺丝，很容易就被骗过去了吧？呵呵呵呵……真是辛苦你了。你的出色表现，我一定会转告给雪姬小姐的。啊，一不小心声音大了一点。周围也许会有人在监视我们，今天你先回去吧。今后必须更加小心才行。',
    2356: '怎么样？你去和他说话了吗？\r\n#L0##b你好像受到了怀疑。他说觉得你很可疑。#l\n#k\r\n\r\n嗯～是吗？看来他的脑袋还不算坏嘛。所以他派你来套我的话？那么我们应该回应一下。',
    2358: '辛苦你了。过一会儿炸弹就会爆炸。你快躲起来吧。在这里晃来晃去的话，说不定会被人发现。',
    2359: '真快！好了，快把印章给我。\r\n\r\n还没结束。还有其他的印章需要回收。',
    2378: '#t4032621#拿回来了吗？\r\n\r\n好的，你做的很好。完成任务的速度也越来越快了。非常好。呵呵。',
    2379: '哦，#b#t4032623##k全部收回来了吗？\r\n\r\n太好了。老实说，我也没想到你能完成得这么出色。',
    2380: '很好，终于完成了。快把最后的印章交给我吧。\r\n\r\n让我们就在这里分手吧。我要先把印章送回去。不过你很快就会收到消息的。为什么？你是真不知道还是装糊涂？你为暗影双刀做了这么多事情，雪姬一定不会把你放着不管的。你很快就会正式成为暗影双刀，我们很快就会再见面的。再见。',
    2383: '好的，他们对达克鲁的看法怎样？\r\n#L0##b大家都很信任达克鲁，但由于最近发生的小偷蘑菇仔事件和之前的先代黑暗领主突然失踪的事件，人们好像对他抱有很多疑问。#l\n#k\r\n\r\n很好，我们得到了非常有用的情报。俗话说，千里之堤，溃于蚁穴。辛苦你了。这次任务完成得非常漂亮。你先回去，等待接受下一个任务。\r\n\r\n如果被人看到你和我说话，说不定会引起别人的怀疑。暂时你必须装作不认识我！',
    2384: '啊，你成功地让幽灵睡觉了吗？当然，把它们消灭掉也可以，呵呵。\r\n\r\n好的，让你大老远地跑一趟，真是辛苦了。喝一杯凉爽的药水吧。',
    2385: '这么快就搜集到三眼章鱼触角了吗？材料的新鲜程度非常重要。快把东西给我吧。\r\n\r\n哦，我还是第一次看到这么新鲜的三眼章鱼触角。接下去就是要花四天四夜时间熬药了。',
    2386: '啊！回来啦。我怕火灭掉，所以一直在这里扇风。快把药草给我。\r\n\r\n呼，这样就行了。我得赶快把药熬好，给雪姬小姐送过去。接下去我还有一个任务要交给你，你过一会儿再来找我吧。'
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
    cm.sendSimple('I am #p1057001#. What will it be?\r\n\r\n#b' + dualMenuText(built.options));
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
    dualFixProgress();          // repair legacy progress slot (2351), else no hand-in entry shows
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
        cm.sendNext('(She keeps her voice low.) The twin blades have eyes all over Kerning; we move carefully.');
    } else {
        cm.sendOk('Speak plainly and do not linger where others can hear.');
        cm.dispose();
    }
}
