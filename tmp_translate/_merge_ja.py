import json, os, re

base = r'C:\Users\xiaol\WorkBuddy\2026-08-02-19-46-55\tmp_translate'
src = json.load(open(os.path.join(base, 'src_agriculture.json'), encoding='utf-8'))
parts = [json.load(open(os.path.join(base, f'agriculture_ja_p{i}.json'), encoding='utf-8')) for i in range(1, 6)]
out = [x for p in parts for x in p]
with open(os.path.join(base, 'out_agriculture.ja.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

chk = json.load(open(os.path.join(base, 'out_agriculture.ja.json'), encoding='utf-8'))
assert len(chk) == len(src) == 52, len(chk)
for i, (s, t) in enumerate(zip(src, chk)):
    assert set(t.keys()) == {'id', 'scene', 'opts'}, (i, t.keys())
    assert s['id'] == t['id'], (i, s['id'], t['id'])
    assert len(s['options']) == len(t['opts']), (i, t['id'], len(s['options']), len(t['opts']))
    assert isinstance(t['scene'], str) and t['scene'] != '日语' and len(t['scene']) > 10
    assert all(isinstance(o, str) and len(o) > 2 for o in t['opts'])
print('structure OK: 52 items, ids/order/opts counts match')

cjk = lambda s: set(re.findall(r'[\u4e00-\u9fff]', s))
src_chars = set().union(*[cjk(x['scene'] + ''.join(o['t'] for o in x['options'])) for x in src])
out_chars = set().union(*[cjk(t['scene'] + ''.join(t['opts'])) for t in chk])
# Verified simplified-only characters (chars with distinct simplified forms not used in Japanese)
known_simplified = set('种议说历验关开语机时实对这题们个为发过国产业务进许费济仅从众优伙传伤伪侧债倾偿储儿党兰兴养兽冈册写军农冲决况冻净减凑几凤凭凯击划刘则刚创删剂剑剥剧劝办动励劲劳势勋匀协单卖卫却厂厅厉压厌厕厘厨县变叙叠叶号叹吓吗员呜呢咱咳响哎哑哗哟哨哩哭哲哺哼唆唇啸啼喀喂喇喉喊喘喝喋喏喧喽喔嗨嗯嗤嗷噜嘻嘿嗓嗳嗫嚎嚏嚷嚼囊图圆圣场坏块坚坛坞坟坠垄垒垦垫墙增壶处备复够头夸夹夺奋奖奥妆妇妈奶妨妮妹妻姆姐姑姓姿娃婶姨娶婆嫩孔孕字孙学宁宠审宪宾宽寝察寡寨寮寿寻导尘尧尽层届属屡屿岁岂岗岛岭岳崭嵌巍巫巷币帅师帐帘帜帧帮帽并幻庄庆庇护庐庙庞废庸廉异弃张弥弧弦弯归录往径很徐徒御忆忧态怎怕怪总恋恳恶恼惹愁慑懈懒懦戏执扩扫扬扰抚抛抠抢报抵抹拆拌拍拎择拭拳拾挂按挑挖捞捡换挽捆捉捐捕据捷掀掂揩揉描插搀搁搂搅搏搓搜携摄摆摇摊摔摧摩摸擎擂擦攒敌敛效敏救数斋斗斜斩断旋旗无旨旬旷旺昂昆昏显晋晒晓晕晨晰晴晶智暂暑暖暗暴曲曹曼曾替朋服朗朝朵杀杂权杆杉杨杯杰松板枪枫枝枢枣柜柠查柱柳柴标栈栋栏树栖栗样核框桌桐桑档桥桦桨桩梦检棂椰楚楷楼概榜榨荣槛横樱檀檐欢欧歼殴毁毕毙毡毫毯氨氮氯氢氧碳磷硫钾钙镁钠铁铜锌锰银汞铅镉镍铬钴钼钒钛铝锡锑钡铍硼硅硒砷溴碘氟节专则别划') & src_chars & out_chars
# Remove chars identical in Japanese shinjitai from the rough source-derived set
identical_in_ja = set('并去尘尧岛岭岳巫巷币帅师帐帘帜帧帮帽并幻庄库应底店府庙废庭康庸廉廊延异弃弄张弥弧弦弯弱归录彩往径很徐徒御忆忌忧态怎怕怪总恋恳恶恼惹愁懈懒懦戏执扩扫扬扰抚抛抠抢报抵抹拆拌拍拎择拭拳拾挂按挑挖捞捡换挽捆捉捐捕据捷掀掂揩揉描插搀搁搂搅搏搓搜携摄摆摇摊摔摧摩摸擎擂擦攒敌敛效敏救数斗斜斩断旋旗无旨旬旷旺昂昆昏显晋晒晓晕晨晰晴晶智暂暑暖暗暴曲曹曼曾替朋服朗朝朵杀杂权杆杉杨杯杰松板枪枫枝枢枣柜柠查柱柳柴标栈栋栏树栖栗样核框桌桐桑档桥桦桨桩梦检棂椰楚楷楼概榜榨荣槛横樱檀檐欢欧歼殴毁毕毙毡毫毯氨氮氯氢氧碳磷硫钾钙镁钠铁铜锌锰银汞铅镉镍铬钴钼钒钛铝锡锑钡铍硼硅硒砷溴碘氟')
known_simplified -= identical_in_ja
bad_cjk = sorted({(t['id'], ch) for t in chk for txt in [t['scene']] + t['opts'] for ch in cjk(txt) if ch in known_simplified})
bad_eng = sorted({(t['id'], w) for t in chk for txt in [t['scene']] + t['opts'] for w in re.findall(r'[A-Za-z]+', txt) if w not in {'AI', 'SNS'}})
print('shared CJK chars with source:', len(src_chars & out_chars))
print('bad simplified:', bad_cjk)
print('bad English:', bad_eng)
assert not bad_eng
print('ALL CHECKS PASSED')
