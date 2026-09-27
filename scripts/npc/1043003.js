/*
 Blue bottle (NPC 1043003) - Quest 2358 "Fabrication", plant a bomb.
 Faithful port of 95 mapleglory JobQuest.dualBlueAlcohol, extended with
 per-location progress and post-completion lockout:
   1. Only responds while quest 2358 is in progress
   2. If this location is already done -> say so, do not respond again
   3. On confirm, record this location's own progress slot (23583)
   4. Once 1/2/3 are all collected -> write hand-in slot (2358, slot 0) = "211"
   5. Say "The bomb has been set. (n/3)"
*/
var SLOT_BASE = 23580;          // per-location progress slots: 23581/23582/23583

function start() {
    if (!cm.isQuestStarted(2358)) {
        cm.dispose();
        return;
    }
    if (isDone()) {
        cm.sendOk("A bomb has already been planted here.");
        cm.dispose();
        return;
    }
    cm.sendYesNo("This is a blue bottle. Would you like to plant a bomb here?");
}

function action(mode, type, selection) {
    if (mode != 1) {
        cm.dispose();
        return;
    }
    if (isDone()) {
        cm.dispose();
        return;
    }
    markDone();
    cm.sendOk("The bomb has been set. (" + doneCount() + "/3)");
    cm.dispose();
}

function getLocationKey(mapId) {
    if (mapId == 103000003) {
        return "3";
    }
    if (mapId == 103010000 || mapId == 103010100) {
        return "2";
    }
    return "1";
}

function isDone() {
    var slot = SLOT_BASE + parseInt(getLocationKey(cm.getPlayer().getMapId()), 10);
    return "" + cm.getQuestProgress(2358, slot) == "1";
}

function doneCount() {
    var n = 0;
    for (var i = 1; i <= 3; i++) {
        if ("" + cm.getQuestProgress(2358, SLOT_BASE + i) == "1") {
            n++;
        }
    }
    return n;
}

function markDone() {
    var key = getLocationKey(cm.getPlayer().getMapId());
    cm.setQuestProgress(2358, SLOT_BASE + parseInt(key, 10), "1");

    // Hand-in slot (2358, slot 0): accumulate location keys, write "211" when 1+2+3 collected
    var cur = "" + cm.getQuestProgress(2358, 0);
    if (cur == "undefined" || cur == "null") {
        cur = "";
    }
    if (cur != "211") {
        if (cur.indexOf(key) == -1) {
            cur += key;
        }
        if (cur.indexOf("1") != -1 && cur.indexOf("2") != -1 && cur.indexOf("3") != -1) {
            cur = "211";
        }
        cm.setQuestProgress(2358, 0, cur);
    }
}
