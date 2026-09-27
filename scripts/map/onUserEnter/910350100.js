/*
    Hidden room (910350100) onUserEnter script -- the summon step of quest 2369 (Dark Lord's Diary).
    Mirrors 95's dualDiary (mapleglory VictoriaIsland.dualDiary):
        if QR(2369) is already "1" -> do nothing;
        else -> useSummoningSack(2109012, 98, 149) (use a summoning sack at (98,149)) + set QR(2369)="1".
    The sack 2109012 (Item.wz/Consume/0210.img/02109012) has 15 entries whose ids are ALL 9001019
    (verified entry by entry against 95 data) -- using the sack therefore summons exactly this mob,
    so spawning 9001019 directly is equivalent (only the item-use visual is skipped).
    Its kill drop (drop_data) yields the "Previous Dark Lord's Diary" (4032617).
    Mounting: BeiDou's MapFactory falls back to the mapid when info/onUserEnter is empty
    (MapleMap.onUserEnter = "910350100" -> map/onUserEnter/910350100.js), so no wz change needed.
*/
function start(ms) {
    if (!ms.isQuestStarted(2369)) {
        return;                                  // only for characters with quest 2369 in progress
    }
    if (ms.getQuestProgress(2369, 0) === "1") {
        return;                                  // summon only once (mirrors the original QR guard)
    }
    ms.spawnMonster(9001019, 98, 149);
    ms.setQuestProgress(2369, 0, "1");
}
