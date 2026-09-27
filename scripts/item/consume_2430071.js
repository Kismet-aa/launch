/*
    Cloudy Glass Orb (2430071) - Dual Blade quest 2363 "Moment of Awakening"
    Aligned with gms-95: double-click to smash the orb -> gain 4032616 (Insight),
    then hand it to Lady Syl at the Blooming Garden.
*/
function start() {
    if (!im.isQuestStarted(2363)) {
        im.playerMessage(5, "There is no reason to smash this glass orb yet.");
        im.dispose();
        return;
    }
    if (im.haveItem(4032616, 1)) {
        im.playerMessage(5, "You already hold the Insight. Bring it to Lady Syl.");
        im.dispose();
        return;
    }
    if (!im.canHold(4032616, 1)) {
        im.playerMessage(5, "Make a free slot in your inventory first.");
        im.dispose();
        return;
    }
    im.gainItem(4032616);
    im.removeAll(2430071);
    im.showInfo("Effect/OnUserEff/normalEffect/mushroomcastle/chatBalloon2");
    im.playerMessage(6, "The glass orb shatters... the legendary Insight is inside!");
    im.dispose();
}
