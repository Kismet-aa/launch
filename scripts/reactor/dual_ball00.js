/*
    Ball room (910350000) reactor script -- mirrors 95's dualBall00
    (mapleglory VictoriaIsland.dualBall00: dropRewards(2430071 x1) + setReactorState(1032001, 0)).
    Re-implemented for BeiDou: rm.dropItems() reads DB table reactordrops
    (insert reactorid=1032001, itemid=2430071, chance=1, questid=0 first);
    reset is handled by the reactor's own reactorTime=15s respawn instead of setState.
    Mounted via wz/Reactor.wz/1032001.img.xml <string name="action" value="dual_ball00"/>.
*/
function act() {
    rm.dropItems();
}
