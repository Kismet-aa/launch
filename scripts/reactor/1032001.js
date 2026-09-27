/*
    Ball room (910350000) reactor script -- mirrors 95's dualBall00
    (mapleglory VictoriaIsland.dualBall00: dropRewards(2430071 x1) + setReactorState(1032001, 0)).
    This server resolves reactor scripts by reactor id
    (ReactorScriptManager: getInvocableScriptEngine("reactor/" + reactor.getId() + ".js")),
    so the file must be named 1032001; the action field in wz/Reactor.wz/1032001.img.xml
    is what the original engine used and is kept for reference.
    Behaviour: rm.dropItems() reads drops from DB table reactordrops
        (inserted reactorid=1032001, itemid=2430071, chance=1, questid=0 -> 100% Opalescent Glass Marble);
    reset is handled by the reactor's own reactorTime=15s respawn instead of setState(0).
*/
function act() {
    rm.dropItems();
}
