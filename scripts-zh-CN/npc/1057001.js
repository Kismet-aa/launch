/*
    红雅（NPC 1057001）
    位置: 废都 103000000
    任务: 发放 13 条 / 交付 13 条
    玩家点选后交给 cm.startQuest / cm.completeQuest,条件已由菜单用 Quest.canStart/canComplete 先把关。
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
var warpOfferOpen = false;      // 飞花院传送询问进行中
var hallStage = -1;             // 飞花院面谈进度：-1 未开始；0 已发屏1；1 已发屏2
var hallWarpPending = false;    // 屏3（"确定"框）已发出，等待玩家点击后传送

/* 诊断日志（写文件，定位"点了没反应"）：F:\beidou083\_hongya_debug.log */
function hlog(msg) {
    try {
        var FileWriter = Java.type('java.io.FileWriter');
        var fw = new FileWriter('F:\\beidou083\\_hongya_debug.log', true);
        fw.write('[' + new Date().toString() + '] ' + msg + '\r\n');
        fw.close();
    } catch (e) {
        // 日志失败不影响主流程
    }
}

/**
 * 暗影双刀老角色兜底：补齐"需要进度槽的任务" —— 这些进度原本应由转职动作或流程脚本写入，
 * 但历史上存在流程缺失（进度从未被写入）的情况，导致 Quest.canComplete 的 infoex 比对
 * 永远失败、任务交不了。这里在对话时补记。
 * 槽位语义（Character.setQuestProgress）：第二参传"该任务的 infoNumber"时，进度写进
 * infoNumber 那个任务的槽 0 —— 2351 的 infoNumber 是 7635，必须写 (2351, 7635, "1")；
 * 写成 (2351, 0, "x") 只会记到 2351 自己的槽 0，与交付校验（查 7635 的槽 0）对不上。
 * 2358（第五项任务-捏造）不在此补记：其进度必须由三处"贴海报/装炸弹"实际写入，
 * 否则与红雅一对话就能直接交付，会跳过整个任务流程。
 */
function dualFixProgress() {
    if (cm.getPlayer().getSubJob() != 1) {
        return;
    }
    if (cm.getJobId() < 400) {
        return;
    }
    if (cm.isQuestStarted(2351)) {
        cm.setQuestProgress(2351, 7635, "1");  // 第一项任务-潜入：伪装成功（写 2351 的 infoNumber 7635 的槽 0）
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

/** 此刻真正可接/可交的任务;条件已由菜单用 Quest.canStart/canComplete 先把关。 */
/** 本 NPC 的编号（脚本文件名即 NPC ID）。 */
var kSelfNpcId = 1057001;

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
                options.push('交付：' + pick.label);
            }
        } else if (dualCanAccept(pick.id)) {
            picks.push(pick);
            options.push('接取：' + pick.label);
        }
    }
    // 2360 进行中：红雅随时把你送回飞花院（对齐原版台词"总有一天你得回到飞花院"）
    if (cm.getPlayer().getMapId() == 103000000 && cm.isQuestStarted(2360)) {
        picks.push({ id: 2360, kind: 'warp', label: '去飞花院' });
        options.push('去飞花院');
    }
    return { picks: picks, options: options };
}

function dualShowMenu() {
    duelMenuOpen = false;
    var built = dualBuildMenu();
    if (built.options.length == 0) {
        // 诊断：2358 进行中却没有任何可办事项时，输出任务链断点信息
        if (cm.isQuestStarted(2358)) {
            try {
                var Quest = Java.type('org.gms.server.quest.Quest');
                var qs = cm.getPlayer().getQuest(Quest.getInstance(2358));
                var st = qs.getStatus().getId();
                var prog = "" + cm.getQuestProgress(2358, 0);
                var canTake;
                try {
                    canTake = Quest.getInstance(2358).canComplete(cm.getPlayer(), kSelfNpcId);
                } catch (e2) {
                    canTake = 'EX:' + e2;
                }
                var infoNum = qs.getInfoNumber();
                var infoEx = "" + qs.getInfoEx();
                cm.sendOk('【2358 任务链诊断】\r\n状态=' + st + '（1=进行中）\r\n交付槽(0)="' + prog + '"\r\n原生canComplete=' + canTake + '\r\ninfoNumber=' + infoNum + '\r\ninfoEx=' + infoEx);
            } catch (e) {
                cm.sendOk('【诊断异常】' + e);
            }
            cm.dispose();
            return true;
        }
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
    if (pick.kind == 'warp') {
        // 2360 进行中：把玩家送回飞花院下层（对齐原版红雅"我来把你送过去"）
        cm.sendOk('我来把你送过去。详细的情况，你去问飞花院的#b西瓦#k吧。');
        cm.warp(103050200);
        cm.dispose();
        return;
    }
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
        // 2360 接取后：屏3（见面台词）由下次与红雅对话时按流程显示（dualHallWarpOffer）
        cm.sendOk('任务已接下，路上小心。');
    } else {
        cm.sendOk('现在还不到时候 —— 等级、职业或前置任务还没满足。');
    }
    cm.dispose();
}

function start() {
    status = -1;
    duelMenuOpen = false;
    warpOfferOpen = false;
    hallStage = -1;
    hallWarpPending = false;
    hlog('=== start() | map=' + cm.getPlayer().getMapId()
        + ' | subJob=' + cm.getPlayer().getSubJob()
        + ' | 2360进行中=' + cm.isQuestStarted(2360)
        + ' | 2360可接=' + dualCanAccept(2360));
    dualFixProgress();          // 老角色补记任务进度（2351/2358），否则菜单里永远不会出现交付项
    // 2358 已集齐（"211"）但客户端可能未同步：重写同值触发一次下发（幂等，无副作用）
    try {
        if (cm.isQuestStarted(2358) && ("" + cm.getQuestProgress(2358, 0)) == "211") {
            cm.setQuestProgress(2358, 0, "211");
        }
    } catch (e) {
        // 忽略：刷新失败不影响正常菜单
    }
    action(1, 0, 0);
}

function action(mode, type, selection) {
    hlog('action: mode=' + mode + ' type=' + type + ' sel=' + selection
        + ' | warpOffer=' + warpOfferOpen + ' menu=' + duelMenuOpen);
    if (mode == -1) {
        cm.dispose();
        return;
    }
    if (mode == 0 && type > 0) {
        // 玩家点了"否"/结束对话
        if (warpOfferOpen) {
            warpOfferOpen = false;
            hlog('warpOffer: 玩家取消');
        }
        if (hallWarpPending) {
            hallWarpPending = false;
            hlog('2360: 屏3 被取消，不传送');
        }
        cm.dispose();
        return;
    }
    if (warpOfferOpen) {
        // 飞花院传送询问的应答（是）
        if (mode == 1) {
            if (!cm.isQuestStarted(2360)) {
                var started = cm.startQuest(2360);
                hlog('warpOffer: startQuest(2360)=' + started);
            }
            cm.sendOk('我来把你送过去。详细的情况，你去问飞花院的#b西瓦#k吧。他是传说中的人物，据说会破坏掉碰到的一切东西。');
            hlog('warpOffer: 调用 warp(103050200) 前');
            cm.warp(103050200);
            hlog('warpOffer: warp 已调用');
        }
        warpOfferOpen = false;
        cm.dispose();
        return;
    }
    if (hallWarpPending) {
        // 屏3（【确定】框）的应答：点确定 → 传送到飞花院下层
        hallWarpPending = false;
        if (mode == 1) {
            hlog('2360: 收到【确定】→ warp(103050200)');
            cm.warp(103050200);
        } else {
            hlog('2360: 未确认（mode=' + mode + '），不传送');
        }
        cm.dispose();
        return;
    }
    if (hallStage >= 0) {
        // 飞花院面谈对话推进（屏1→屏2→接取+屏3）
        dualHallTalkNext(mode);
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
        // 飞花院面谈优先：2360 可接 → 屏1；进行中未说屏3 → 屏3
        if (dualHallTalk()) {
            return;
        }
        if (dualShowMenu()) {
            return;
        }
        cm.sendNext('（她把声音压得很低。）双刀的影子在废都里到处都是，我们得小心行事。');
    } else {
        cm.sendOk('有事就直说，别在人多的地方耽搁。');
        cm.dispose();
    }
}

/* 飞花院面谈对话（原版 Say.img/2360 组0 全程：屏1→屏2→接取→屏3）：
   - 2360 可接（未接、条件满足）→ 屏1 → 屏2 → 接取 + 屏3
   - 2360 进行中且屏3未展示 → 屏3（只显示一次；槽0 作标记，2360 无 infoex 校验，安全） */
function dualHallTalk() {
    if (cm.getPlayer().getSubJob() != 1) {
        return false;
    }
    if (cm.getPlayer().getMapId() != 103000000) {
        return false;
    }
    if (cm.isQuestStarted(2360)) {
        var shown = "" + cm.getQuestProgress(2360, 0);
        if (shown != "1") {
            cm.setQuestProgress(2360, 0, "1");
            hallWarpPending = true;    // 等玩家点【确定】后传送
            hlog('2360: 显示屏3（进行中·首次），等待【确定】传送');
            cm.sendOk('我来把你送过去。详细的情况，你去问飞花院的#b西瓦#k吧。他是传说中的人物，据说会破坏掉碰到的一切东西。');
            return true;               // 不 dispose：等待【确定】回调
        }
        hlog('2360: 屏3 已展示过，进入常规菜单');
        return false;
    }
    // 2360 可接时不发对话：接取对话由客户端任务UI（组0：屏1/屏2）负责；
    // 接取完成后再次面谈才由本函数发屏3。
    return false;
}

/* 面谈对话的应答（action 中优先处理） */
function dualHallTalkNext(mode) {
    if (hallStage == 0) {
        if (mode != 1) {
            hallStage = -1;
            cm.dispose();
            return;
        }
        hallStage = 1;
        hlog('2360: 面谈屏2');
        cm.sendNext('哎呀！忘了告诉你了。那是我们暗影双刀居住的地方，名叫#b飞花院#k。因此有些人也把我们叫做#b飞花团#k。总之，雪姬小姐就在那里。但是那里不是谁都可以去的，必须通过我才能过去。你现在获得了到那里去的资格。快到废都来找我吧。');
        return;
    }
    if (hallStage == 1) {
        hallStage = -1;
        if (mode == 1) {
            var ok = cm.startQuest(2360);
            cm.setQuestProgress(2360, 0, "1");    // 屏3 已在面谈中显示，写标记防重复
            hallWarpPending = true;               // 等玩家点【确定】后传送
            hlog('2360: 面谈接取=' + ok + '，显示屏3（等待【确定】传送）');
            cm.sendOk('我来把你送过去。详细的情况，你去问飞花院的#b西瓦#k吧。他是传说中的人物，据说会破坏掉碰到的一切东西。');
        } else {
            cm.dispose();
        }
        return;
    }
}
