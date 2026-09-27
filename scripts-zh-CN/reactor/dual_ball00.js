/*
    珠房（910350000）反应堆脚本 —— 对照 95 的 dualBall00
    （mapleglory VictoriaIsland.dualBall00：dropRewards(2430071 x1) + setReactorState(1032001, 0)）。
    这里按 BeiDou 机制实现：rm.dropItems() 从数据库 reactordrops 表取掉落
    （需先插入 reactorid=1032001, itemid=2430071, chance=1, questid=0）；
    复位交给反应堆自带的 reactorTime=15 秒自动重生，不再手动 setState。
    挂载：由 wz/Reactor.wz/1032001.img.xml 的 <string name="action" value="dual_ball00"/> 指定。
*/
function act() {
    rm.dropItems();
}
