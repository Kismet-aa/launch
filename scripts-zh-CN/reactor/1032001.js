/*
    珠房（910350000）反应堆脚本 —— 对照 95 的 dualBall00
    （mapleglory VictoriaIsland.dualBall00：dropRewards(2430071 x1) + setReactorState(1032001, 0)）。
    本服务端按反应堆 id 找脚本
    （ReactorScriptManager: getInvocableScriptEngine("reactor/" + reactor.getId() + ".js")），
    所以文件名必须是 1032001；wz/Reactor.wz/1032001.img.xml 里的 action 字段是原版引擎用的，保留作对照。
    行为：rm.dropItems() 从数据库 reactordrops 取掉落
        （已插入 reactorid=1032001, itemid=2430071, chance=1, questid=0 → 100% 掉「浑浊的玻璃珠」）；
    复位交给反应堆自带的 reactorTime=15 秒自动重生，不再手动 setState(0)。
*/
function act() {
    rm.dropItems();
}
