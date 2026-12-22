// 第三批歌，一行一首，由 composer.js 展開。
// id|歌名|風格|分類|每分鐘拍數|編曲（styles.js）|主旋律音色（synth.js）|M 大調 m 小調|角色 底色 亮色 衣服 襯色 頭髮 膚色 配件
// id 是亂數種子，也是最高分的鑰匙：改了就會變成另一首歌。
import { compose } from './composer.js';

export const CATALOG = `
berry|草莓炸彈|甜辣 K-pop|kpop|124|jersey|eh|M|twin ff5c7a fff3a0 ffffff c8143c d81e4a fair
glass|玻璃鞋|公主 K-pop|kpop|116|candy|ah|M|buns c9b6ff ffffff ffd1ec 8a4fd0 5b3a8c fair crown
thunder|雷霆萬鈞|戰鬥 K-pop|kpop|130|hard|eh|m|idol 1d3fbb ffe14d 15151f ffe14d f2f2f2 fair
mirror|鏡中的我|暗黑 K-pop|kpop|108|garage|oh|m|bob 3a3f4c e8edf5 0f1116 d9dfe8 0f1116 fair
peach|蜜桃汽泡|清甜 K-pop|kpop|120|tropical|ah|M|pony ffab8f fff6c8 ffffff ff5f5f 9a4a2a fair flower
venom|毒玫瑰|危險 K-pop|kpop|100|trap|ah|m|bob 7a0f2e ffb3c0 120a10 ff2f56 120a10 fair flower
wings|展翅高飛|勵志 K-pop|kpop|126|edm|ah|M|idol 4aa8ff fff27a ffffff 1a4fd0 3a2418 fair
dreamer|白日夢遊|朦朧 K-pop|kpop|110|dream|oh|M|buns b7a4f0 fff4bf ffffff 6a4fd0 d8a0e8 fair
tiger|虎虎生威|狂野 K-pop|kpop|128|hard|duet|m|idol ff8a00 fff0b0 1a1210 ff8a00 e6a23c tan
lolly|棒棒糖日記|繽紛 K-pop|kpop|122|candy|square|M|twin 5fd8c4 fff27a ff6fb0 7c4dff ff6fb0 fair
midnight|午夜電話|感性 K-pop|kpop|104|garage|ah|m|pony 1f2a5c ffd6a0 e8e2f5 ffb35c 1a1430 fair phones
laser|雷射眼神|未來 K-pop|kpop|127|edm|synth|m|idol 0b5e6b 9dfcff e8fbff 00d6d6 cfeef2 fair shades
petal|落花有意|古風 K-pop|kpop|106|dream|pluck|m|buns d94f70 ffe6c4 fff5ec b3203f 1c0f12 fair flower
sugar|糖霜女孩|泡泡 K-pop|kpop|125|jersey|ah|M|twin ff9ed8 d8fff4 ffffff ff4fa8 f2d06b fair
hero|英雄登場|史詩 K-pop|kpop|132|hard|brass|m|idol b01818 ffd86b 20222e ffd86b 20140f tan
lemon|檸檬心情|酸甜 K-pop|kpop|118|tropical|eh|M|pony ffe94a ffffff ffffff 34a853 6b3a1e fair
storm|風暴女神|氣勢 K-pop|kpop|102|trap|brass|m|bob 38506e cfe9ff e9eef5 6fc3ff e9eef5 fair
heartbeat|怦然心動|戀愛 K-pop|kpop|121|candy|duet|M|pony ff6f91 fff0f3 ffffff e02654 2a1418 fair
galaxy|銀河練習生|夢想 K-pop|kpop|124|edm|bell|M|idol 3b2a8c ffe98a f2f0ff ff9ad5 b9a6ff fair
sneaker|白波鞋|街頭 K-pop|kpop|112|funk|eh|m|cap f26b3a fff0c4 f7f7f7 1f3f8f 2a1810 tan
velvet|絲絨紅唇|成熟 K-pop|kpop|105|citypop|oh|m|bob 8c1c3c ffc9b0 2a0a16 ff8f8f 2a0a16 tan
sparkle|閃閃發光|元氣 K-pop|kpop|128|edm|duet|M|twin ffb82e ffffff ff5f9e ffffff 8a3f1e fair crown
ninja|影子忍者|神秘 K-pop|kpop|126|jersey|pluck|m|idol 24332c a6ff9e 0f1512 4de07a 0f1512 fair
cotton|棉花糖雲|柔軟 K-pop|kpop|108|dream|ah|M|buns 9fd8ff ffffff ffd6ea ff8fc0 ffb3d9 fair flower
rebel|叛逆校園|搖滾 K-pop|kpop|134|hard|ah|m|pony 2f4f3a ffe88a f4f4f0 d8382e 17120f fair phones
jelly|果凍舞步|彈跳 K-pop|kpop|123|house|eh|M|twin 7be04a ffffff ff7a3d 2f7fd6 2f7fd6 fair
goddess|月亮女神|優雅 K-pop|kpop|100|dream|flute|m|buns 46407a fff3c0 fffdf0 e8c868 e8d9a8 fair crown
rush|心跳加速|極速 K-pop|kpop|136|edm|eh|m|idol e6004c fff06b 1a1a24 fff06b 3a1010 fair shades
bubble|泡泡戰爭|搞怪 K-pop|kpop|120|chip|eh|M|twin 38c6f4 fff27a fffbe0 ff5a7a ff5a7a fair phones
encore|安可時刻|感動 K-pop|kpop|114|citypop|duet|M|idol f0587c fff2c2 ffffff 3f3fbf 5a3020 fair
circuit|電路迷宮|工業電子|edm|128|house|square|m|robot 2c3e50 7dffcf 6c8296 ff7a3d 6c8296 fair
aurora|極光之夜|氛圍電子|edm|112|dream|bell|m|astro 0f5c5c a8ffde eef8f6 7dffcf ffffff fair
turbo|渦輪增壓|硬派電子|edm|140|hardstyle|synth|m|idol d9251c fff27a 16161c fff27a 16161c fair shades
arcade|街機高手|8-bit 舞曲|edm|132|chip|square|M|cap 7a3fe0 fff27a ff4f6d 34e0c0 2a1810 fair phones
laserbeam|激光派對|銳舞|edm|130|house|synth|m|buns 111a66 8dff6a 8dff6a ff4fd0 ff4fd0 fair shades
bassline|低音地震|重低音|edm|88|dnb|synth|m|cap 3d4a2a e4ff7a 1a1f12 e4ff7a 1a120c dark
glitch|當機中|故障電子|edm|126|jersey|square|m|robot 8a1fd0 b8ffef 3b3b4f 40ffd0 3b3b4f fair
skyline|天際線|旋律浩室|edm|122|house|bell|M|pony 2f7fe0 ffe6a0 ffffff ffb52e 4a2a1a fair
hyper|超速模式|極速電子|edm|142|hardstyle|eh|m|twin ff3d9a eaff5a 1f1430 40f0ff 40f0ff fair
ocean|深海電波|深沉浩室|edm|118|house|oh|m|astro 0a4a7a 9df0ff e4f4fb ffb347 ffffff fair
pulse|脈搏|簡約電子|edm|124|house|pluck|m|bob d8dde3 ffffff 20242c ff3d3d 20242c fair
cyber|賽博城市|合成波|edm|106|synth|synth|m|idol 2a0f5c ff9ae8 1c1c30 00e5ff ff5ad0 fair shades
trance|無盡旋轉|出神音樂|edm|136|edm|bell|m|buns 0077b6 fff0a0 f4faff ffd23f f4e2a8 fair
magnet|磁力貓|俏皮電子|edm|120|jersey|bell|M|bob ff6b35 fff3d0 2b2d42 ffd166 2b2d42 fair ears
alienation|外星來客|怪趣電子|edm|114|chip|wail|m|alien 5a2fc2 c6ff5a c9c4e8 ff8ad0 8fe36a fair
lofi|雨天書房|Lo-fi 慢搖|edm|86|lofi|flute|M|pony 8a9a7b fff2d0 f2e6d0 c96f4a 4a2f20 fair phones
starship|星艦出擊|太空歌劇|edm|138|hardstyle|brass|m|astro 6b0f3a ffd9a0 f0f0f8 ffb02e ffffff fair
quartz|水晶共鳴|冰涼電子|edm|94|lofi|bell|m|buns 78c8c0 ffffff f6fffd 3a8f9f d9f2ef fair
rocknroll|點唱機|五十年代搖滾|retro|144|rock|synth|M|idol 2fa3a0 fff2b8 c8202c ffffff 1a0f0a fair
boogie|布基之夜|放克的士高|retro|116|disco|ah|m|afro 6b2fa0 ffd84d ff7a3d ffd84d 1c0f1c brown
rollerskate|滾軸溜冰場|八十年代|retro|120|disco|synth|M|pony ff7fae b8fff0 40c8c0 ffe14d c86a2a fair
cassette|卡式錄音帶|懷舊合成|retro|108|citypop|square|m|cap 3f6fa8 ffd9a0 ff8f4a fff0d0 3a2010 fair phones
speakeasy|地下酒吧|搖擺樂|retro|126|swing|brass|m|idol 4a3420 ffdf9a 2a2a32 ffdf9a 17100c brown
chacha|查查查|拉丁舞廳|retro|124|latin|brass|m|pony c8384a ffe9b0 2a1420 ffc23d 1c0c0c tan flower
hollywood|星光大道|大樂隊|retro|132|swing|duet|M|buns 1f2f5a ffe7a0 f6e8c8 d8a83d d8a83d fair crown
soul|靈魂列車|騷靈放克|retro|106|funk|ah|m|afro b5541c ffe0a0 2f6f5f ffe0a0 20120a dark
vinyl|黑膠唱片|復古浩室|retro|118|disco|oh|m|bob e0a030 fff6dc 3a2a5a e85a3a 2a1a14 tan shades
surf|衝浪男孩|沙灘搖滾|retro|140|rock|pluck|M|idol 3fc1e8 fff6b0 ff8f3f ffffff f0c850 tan shades
western|荒野對決|西部片|retro|112|country|wail|m|idol b5642f ffe8c0 3a2a22 d8b070 2a1810 tan cowboy
barn|穀倉派對|方塊舞|retro|128|country|pluck|M|pony 8fb84a fff4c8 d8483a ffffff b5642a fair cowboy
neonjazz|藍調時分|藍調搖擺|retro|100|swing|flute|m|cap 2a4a7a cfe4ff 1a2238 ffce6b 120c0a dark
polka|手風琴日記|波爾卡|retro|122|polka|synth|M|twin d84f3f fff0c0 ffffff 2f8f5a e0b050 fair
tango|玫瑰探戈|探戈|world|112|tango|wail|m|bob a01028 ffd0a8 1a0c10 e8283c 1a0c10 tan flower
bollywood|寶萊塢之夜|印度舞曲|world|116|bhangra|pluck|m|buns e8501c ffe27a c81e8c ffd23f 1a0c08 brown flower
punjabi|鼓舞人心|班格拉鼓|world|104|bhangra|brass|M|idol f0b020 fff4c0 1f7a4a e8402a 1a0c08 brown
amapiano|金色黃昏|Amapiano|world|112|amapiano|ah|m|afro d8782a ffe8a8 2a2440 ffc23d 140a06 dark shades
lagos|海港節奏|Afropop|world|110|afro|duet|M|buns 128a6a ffe06b ff6f3a ffe06b 1a0c06 dark
bachata|月下慢舞|加勒比情歌|world|100|reggaeton|oh|m|pony 5a2a6a ffc8a0 ff5f6f ffd86b 1c0e0c tan flower
carnival|嘉年華花車|巴西鼓樂|world|134|latin|brass|M|twin 12a05c fff05a 2f5fe0 ffb52e 2a120a brown crown
salsa|辣椒莎莎|莎莎|world|122|latin|pluck|m|hat e02f2f fff0b8 ffb52e fff0b8 2a0f08 tan
island|小島時光|雷鬼海風|world|92|reggaeton|flute|M|cap 1fae8a fff27a ffd23f d8382e 1a0d08 dark
desert|沙漠商隊|中東風情|world|108|bhangra|wail|m|buns d8a860 ffffff 4a2f8a ffd86b 1c0f0a tan
balkan|巴爾幹車輪|東歐銅管|world|138|polka|brass|m|idol 7a2f1c ffe0a0 e8c060 c8283a 20100a fair
highland|高地風笛|塞爾特舞|world|124|country|wail|M|pony 2f7a4a fff0c8 ffffff c83a3a e07a2a fair
taiko|太鼓祭典|日式祭典|world|120|lion|flute|m|idol 2a4a9a ffffff f5f5f5 d8283a 101014 fair
silk|絲路花雨|東方幻想|world|102|dream|pluck|m|buns 1f8a8a ffe6a8 ffd9c8 d84f5f 14100f fair flower
birthday|生日快閃|生日派對|party|124|candy|bell|M|twin ff8fa0 fff7a0 7fd8ff ffffff e8a040 fair crown
firework|煙花倒數|除夕倒數|party|128|edm|ah|M|idol 1a1f5a ffe06b f5f5ff ff5a7a 1c1424 fair crown
redpacket|紅包滿天飛|賀年電音|party|126|lion|square|M|bunny e0281c ffe27a e8b020 ffe27a ffffff fair
lantern|元宵燈謎|花燈夜遊|party|108|lion|bell|M|buns b3201c ffd98a ffcf5a fff2d0 1c0c0a fair flower
moonbunny|玉兔月餅|中秋遊園|party|112|dream|pluck|M|bunny 2f3f80 ffe9a0 f6d9e6 ffc94d f8f4f0 fair
dragonboat|龍舟競渡|端午戰鼓|party|132|lion|brass|m|cap 0f8f8f ffe06b f0f0e8 e84a2a 1a100a tan
valentine|朱古力告白|情人節|party|114|candy|oh|M|pony c83a5a ffe0e6 6a3a2a ff9ab0 4a2418 fair flower
egghunt|復活蛋大搜索|復活節|party|122|tropical|bell|M|bunny a8e07a fff9c0 ffc0dc ff8fb0 ffffff fair
witch|女巫掃帚|萬聖夜|party|116|spooky|eh|m|bob 2f1a4a b8ff6a 1a1024 b8ff6a 5a2f8a fair ears
skeleton|骷髏骨頭舞|搞鬼派對|party|128|spooky|square|m|pumpkin 1f4a3a ffb84d 101018 ffb84d f08a1c fair
reindeer|馴鹿快跑|聖誕極速|party|138|bells|square|M|bear 1f7a4a fff2c8 c8202c ffffff a8683a fair
gingerbread|薑餅人|聖誕甜點|party|110|bells|pluck|M|santa 8a4a2a ffe8c8 c8282c ffffff 5a2c14 fair
panda|熊貓打拳|功夫體操|kids|112|lion|pluck|M|panda 6fbf4a ffffff e8402a ffd23f f8f8f8 fair
bunnyhop|兔仔跳跳|蹦蹦跳|kids|126|candy|square|M|bunny ffc2dc ffffff 7fc8ff ff8fb8 ffffff fair
froggy|青蛙噗通|池塘舞曲|kids|118|polka|square|M|frog 3fb8d8 fff27a 2f8f4a ffd84d 6fd04a fair
bearhug|小熊抱抱|溫暖慢拍|kids|98|lofi|bell|M|bear ffd08a fff8e0 d8583a fff0c8 b8763a fair
chick|小雞啄米|農場派對|kids|128|country|square|M|chick 7fd4f0 fffad0 ff8f3a ffffff ffe04a fair
piggy|豬豬泥漿浴|農場放克|kids|108|funk|square|m|pig 9fd05a ffffff 3f7fd0 ffffff ffa8bc fair
dino|恐龍大腳板|侏羅紀跺腳|kids|100|trap|brass|m|frog f08a3a fff2b0 3f9f6a ffe06b 4fc07a fair
abc|數字體操|一二三四|kids|120|chip|bell|M|cap 3f9ff0 fff27a ff5f4a ffffff 3a2010 fair
veggie|蔬菜大軍|營養進行曲|kids|116|polka|brass|M|pumpkin 5aa83a fff0a8 2f6f3a ffffff f0862a fair
bathtime|泡泡浴|洗白白之歌|kids|110|tropical|square|M|chick a8e4ff ffffff ffffff ff9f43 fff06b fair
icecream|雪糕車來了|夏日甜點|kids|122|bells|bell|M|twin ffd6e6 ffffff 8fe0d0 ff7fa8 8a5a3a fair
sleepover|枕頭大戰|睡衣派對|kids|132|jersey|eh|M|panda 8f7fe0 fff4b0 ffc6d8 ffffff f8f8f8 fair
`.trim().split('\n').map(compose);
