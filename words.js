/* MOODIVE — 낱말 사전과 검색 방향 목록
 * 한국어 디자인 표현을 영어 검색어로 옮기고, 검색 방향을 넓히는 재료입니다.
 * 낱말을 더하고 싶으면 아래 배열에 한 줄씩 추가하면 됩니다.
 */
window.MD_WORDS = (() => {
  'use strict';

  // 분야: [찾을 표현, 한국어 이름, 플랫폼 검색어, 박물관 검색어]
  const fields = [
    [/로고|심벌|심볼|엠블럼|\blogos?\b/i, '로고', 'logo design', 'badge'],
    [/브랜딩|브랜드|아이덴티티|\bbrand(ing)?\b|\bidentity\b/i, '브랜딩', 'brand identity', 'trade card'],
    [/포스터|\bposters?\b/i, '포스터', 'poster design', 'poster'],
    [/패키지|패키징|포장|용기|\bpackag\w*/i, '패키지', 'packaging design', 'packaging'],
    [/책\s?표지|북\s?커버|북\s?디자인|책\s?디자인|단행본|\bbook\b/i, '책', 'book cover design', 'book cover'],
    [/잡지|매거진|편집\s?디자인|편집|에디토리얼|리플렛|브로슈어|\beditorial\b|\bmagazine\b/i, '편집 디자인', 'editorial design', 'magazine'],
    [/타이포그래피|타이포그라피|타이포|서체|폰트|글자|레터링|\btypograph\w*|\blettering\b|\btypeface\b/i, '타이포그래피', 'typography', 'poster'],
    [/초대장|청첩장|카드\s?디자인|명함|엽서|\binvitation\b/i, '초대장', 'invitation card design', 'invitation'],
    [/앨범|음반|LP|바이닐|커버\s?아트|\balbum\b|\bvinyl\b/, '음반', 'album cover design', 'record sleeve'],
    [/웹\s?사이트|웹|홈페이지|랜딩|\bwebsite\b|\bweb\b/i, '웹', 'website design', 'poster'],
    [/앱|인터페이스|화면|대시보드|\bUI\b|\bUX\b|\binterface\b/i, '화면 디자인', 'app interface design', 'poster'],
    [/일러스트레이션|일러스트|삽화|그림(?!자)|\billustration\b/i, '일러스트', 'illustration', 'illustration'],
    [/캐릭터|마스코트|\bmascot\b/i, '캐릭터', 'character design', 'puppet'],
    [/모션|영상|애니메이션|\bmotion\b|\banimation\b/i, '모션', 'motion graphics', 'poster'],
    [/전시|팝업|공간|인테리어|부스|\bexhibition\b|\binterior\b/i, '공간', 'exhibition design', 'set design'],
    [/건축|건물|\barchitecture\b/i, '건축', 'architecture', 'architectural drawing'],
    [/사진|촬영|화보|룩북|\bphoto\w*/i, '사진', 'editorial photography', 'photograph'],
    [/의상|패션|옷|티셔츠|\bfashion\b/i, '패션', 'fashion design', 'dress'],
    [/굿즈|스티커|키트|문구|\bmerch\b|\bsticker\b/i, '굿즈', 'merchandise design', 'badge'],
    [/픽토그램|아이콘|사인|표지판|안내|\bicons?\b|\bsignage\b/i, '사인', 'signage pictogram', 'poster'],
    [/가구|의자|조명|램프|제품|오브제|\bfurniture\b|\bproduct\b/i, '제품', 'product design', 'chair'],
    [/패턴|무늬|텍스타일|직물|\bpattern\b|\btextile\b/i, '패턴', 'pattern design', 'furnishing fabric'],
    [/그래픽|\bgraphics?\b/i, '그래픽', 'graphic design', 'poster']
  ];

  // 형태: [찾을 표현, 한국어 이름, 영어, 닮은 것들, 반대]
  const forms = [
    [/분열|증식|번식|세포|쪼개|나뉘|갈라|\bcell\w*|\bsplit\w*/i, '갈라지고 늘어나는', 'multiplying shapes', ['soap bubbles', 'cracked earth', 'frog spawn', 'river delta', 'marbled paper'], 'single solid shape'],
    [/원형|동그라미|동그란|둥근|(?<![가-힣])원(이|을|으로|의|들)(?![가-힣])|\bcircle\w*|\bcircular\b|\bround\b/i, '둥근', 'circular', ['tree rings', 'full moon', 'plates', 'clock face', 'bicycle wheel'], 'angular'],
    [/유기적|물결|흐르|흘러|곡선|\borganic\b|\bfluid\b|\bcurv\w*/i, '흐르는', 'organic curves', ['seashell', 'sand dunes', 'seaweed', 'smoke', 'topographic map'], 'rigid grid'],
    [/기하학|도형|\bgeometr\w*/i, '기하학적인', 'geometric', ['crystal', 'honeycomb', 'kite', 'quilt', 'parquet floor'], 'organic hand drawn'],
    [/격자|그리드|모듈|블록|타일|\bgrid\b|\bmodular\b/i, '반복되는 칸', 'modular grid', ['tiles', 'windows', 'chessboard', 'woven basket', 'honeycomb'], 'scattered collage'],
    [/점묘|점들|망점|도트|\bdots?\b|\bhalftone\b/i, '점으로 된', 'dots halftone', ['beadwork', 'dice', 'constellation', 'ladybird', 'braille'], 'solid color blocks'],
    [/선으로|라인|줄무늬|스트라이프|\blines?\b|\bstripes?\b/i, '선으로 된', 'line stripes', ['zebra', 'ploughed field', 'railway tracks', 'awning', 'sheet music'], 'solid silhouette'],
    [/(?<![가-힣])별|반짝|빛나|\bstars?\b|\bsparkl\w*/i, '반짝이는', 'star sparkle', ['fireworks', 'comet', 'snowflake', 'chandelier', 'sequins'], 'matte shadow'],
    [/식물|잎|덩굴|\bfloral\b|\bbotanical\b/i, '식물', 'botanical', ['pressed flowers', 'mushroom', 'coral', 'herbarium', 'seed packet'], 'mechanical'],
    [/동물|\banimals?\b/i, '동물', 'animal', ['toy animals', 'carousel', 'weathervane', 'cave painting', 'puppet'], 'architecture'],
    [/손\s?글씨|손으로|낙서|드로잉|\bhand\s?drawn\b|\bdoodle\b/i, '손으로 그린', 'hand drawn', ['children drawing', 'chalkboard', 'sketchbook', 'graffiti', 'embroidery'], 'precise technical drawing'],
    [/겹치|겹쳐|레이어|투명|\boverlap\w*|\blayer\w*|\btransparent\b/i, '겹치는', 'overlapping transparent', ['stained glass', 'tissue paper', 'sunglasses', 'shadow puppet', 'x-ray flower'], 'flat single layer'],
    [/얽히|연결|네트워크|관계|\bconnect\w*|\bnetwork\b/i, '이어지는', 'connected network', ['spider web', 'knots', 'subway map', 'lace', 'tree roots'], 'isolated object'],
    [/움직|회전|돌아가|키네틱|변형|\bkinetic\b|\bspinning\b|\bmorph\w*/i, '움직이는', 'kinetic', ['windmill', 'spinning top', 'mobile sculpture', 'dancers', 'waves'], 'still life'],
    [/입체|3D|부피|볼륨|\bsculptural\b/i, '입체적인', 'sculptural', ['origami', 'pop-up book', 'cake', 'masks', 'building blocks'], 'flat graphic'],
    [/여백|빈\s?공간|비어|\bnegative space\b|\bempty\b/i, '여백이 있는', 'negative space', ['snow landscape', 'paper cut silhouette', 'moon jar', 'shadow', 'window'], 'dense maximalist'],
    [/콜라주|꼴라주|조합|섞|\bcollage\b/i, '섞어 붙인', 'collage', ['patchwork quilt', 'scrapbook', 'mosaic', 'market stall', 'stamp collection'], 'single object'],
    [/픽셀|8비트|\bpixel\w*/i, '픽셀', 'pixel', ['cross stitch', 'mosaic', 'knitting pattern', 'beadwork', 'tapestry'], 'smooth gradient'],
    [/말풍선|대화|언어|\bspeech\b|\blanguage\b/i, '말', 'speech bubble', ['telephone', 'alphabet blocks', 'postcards', 'sign language', 'theatre masks'], 'silence']
  ];

  // 분위기: [찾을 표현, 한국어 이름, 영어, 반대]
  const moods = [
    [/실험적|\bexperimental\b/i, '실험적인', 'experimental', 'classic'],
    [/미니멀|심플|간결|단순|\bminimal\w*|\bsimple\b/i, '단순한', 'minimal', 'ornate maximalist'],
    [/화려|맥시멀|장식적|\bmaximal\w*|\bornate\b/i, '화려한', 'ornate', 'minimal'],
    [/부드러|포근|말랑|몽글|\bsoft\b/i, '부드러운', 'soft', 'sharp angular'],
    [/차가|차분|고요|조용|\bcalm\b|\bquiet\b/i, '차분한', 'calm', 'loud vibrant'],
    [/따뜻|따듯|아늑|\bwarm\b|\bcozy\b/i, '따뜻한', 'warm', 'cold industrial'],
    [/귀여|깜찍|아기자기|\bcute\b/i, '귀여운', 'cute', 'severe'],
    [/유쾌|재밌|재미|장난(?!감)|발랄|\bplayful\b|\bfun\b/i, '장난스러운', 'playful', 'solemn'],
    [/강렬|힘찬|거친|\bbold\b|\braw\b/i, '강렬한', 'bold', 'delicate'],
    [/우아|고급|세련|\belegant\b|\bluxur\w*/i, '우아한', 'elegant', 'raw punk'],
    [/몽환|꿈|환상|초현실|\bdream\w*|\bsurreal\w*/i, '꿈같은', 'surreal dreamy', 'documentary'],
    [/어두운|어둡|다크|\bdark\b/i, '어두운', 'dark', 'bright pastel'],
    [/밝은|산뜻|상큼|파스텔|\bbright\b|\bpastel\b/i, '밝은', 'bright pastel', 'dark monochrome'],
    [/노란|노랑/, '노란', 'yellow', 'purple'], [/빨간|빨강|붉은/, '빨간', 'red', 'green'], [/파란|파랑|푸른/, '파란', 'blue', 'orange'], [/초록|녹색/, '초록', 'green', 'red'], [/분홍|핑크/, '분홍', 'pink', 'green'], [/보라색|보랏빛/, '보라색', 'purple', 'yellow'],
    [/흑백|모노톤|\bmonochrome\b|\bblack and white\b/i, '흑백', 'black and white', 'multicolor'],
    [/컬러풀|알록달록|원색|\bcolou?rful\b/i, '알록달록한', 'colorful', 'monochrome'],
    [/레트로|빈티지|복고|옛날|\bretro\b|\bvintage\b/i, '옛날 느낌의', 'vintage', 'futuristic'],
    [/미래|사이버|\bfuturis\w*|\bcyber\w*/i, '미래적인', 'futuristic', 'folk craft'],
    [/자연스러|자연|\bnatural\b/i, '자연스러운', 'natural', 'synthetic'],
    [/전통|한국적|동양|\btraditional\b|\bkorean\b/i, '한국 전통의', 'traditional korean', 'modernist'],
    [/키치|촌스러|\bkitsch\b/i, '키치한', 'kitsch', 'refined'],
    [/에너지|역동|활기|활발|\benerg\w*|\bdynamic\b/i, '에너지 있는', 'energetic', 'still quiet'],
    [/쓸쓸|외로|고독|\blonel\w*/i, '쓸쓸한', 'lonely', 'crowded festive'],
    [/낯선|기묘|이상한|\bweird\b|\bstrange\b/i, '낯선', 'strange', 'familiar everyday']
  ];

  // 재료: [찾을 표현, 한국어 이름, 영어]
  const materials = [
    [/메탈릭|메탈|크롬|금속|은색|\bmetal\w*|\bchrome\b/i, '금속', 'chrome metal'],
    [/유리|글라스|\bglass\b/i, '유리', 'glass'],
    [/종이|페이퍼|\bpaper\b/i, '종이', 'paper'],
    [/나무|목재|\bwood\w*/i, '나무', 'wood'],
    [/(?<![가-힣])돌(?!아)|바위|대리석|\bstone\b|\bmarble\b/i, '돌', 'stone'],
    [/도자기|세라믹|흙|점토|\bceramic\w*|\bclay\b/i, '도자기', 'ceramic'],
    [/천으로|패브릭|자수|(?<![가-힣])실로|뜨개|\bfabric\b|\bembroider\w*/i, '천', 'embroidered fabric'],
    [/네온|형광|\bneon\b/i, '네온', 'neon'],
    [/플라스틱|아크릴|비닐|\bplastic\b|\bacrylic\b/i, '플라스틱', 'plastic'],
    [/물감|수채|유화|\bwatercolou?r\b|\bpaint\w*/i, '물감', 'watercolor'],
    [/리소|실크스크린|판화|\briso\w*|\bscreen\s?print\w*/i, '판화', 'screenprint'],
    [/그라데이션|그라디언트|\bgradient\b/i, '그라데이션', 'gradient']
  ];

  // 대상: [찾을 표현, 한국어 이름, 영어]
  const subjects = [
    [/소셜\s?클럽|모임|동아리|커뮤니티|클럽|\bclub\b/i, '클럽', 'social club'],
    [/취미|놀이|게임|\bhobby\b|\bgame\b/i, '취미', 'hobby games'],
    [/커피|카페|\bcoffee\b|\bcafe\b/i, '카페', 'coffee'],
    [/향수|화장품|뷰티|스킨케어|\bperfume\b|\bcosmetic\w*|\bbeauty\b/i, '화장품', 'cosmetics'],
    [/음악|디제이|DJ|(?<!바우)하우스|재즈|콘서트|\bmusic\b/i, '음악', 'music'],
    [/(?<![가-힣])술|와인|맥주|막걸리|\bwine\b|\bbeer\b/i, '술', 'wine bottle'],
    [/빵|디저트|케이크|초콜릿|과자|\bbakery\b|\bdessert\b/i, '디저트', 'bakery confectionery'],
    [/음식|식당|레스토랑|\bfood\b|\brestaurant\b/i, '음식', 'food'],
    [/여행|지도|\btravel\b|\bmaps?\b/i, '여행', 'travel map'],
    [/바다|해변|파도|\bsea\b|\bocean\b/i, '바다', 'ocean'],
    [/우주|행성|\bspace\b|\bplanet\b/i, '우주', 'outer space'],
    [/파티|축제|페스티벌|\bparty\b|\bfestival\b/i, '축제', 'festival'],
    [/서점|도서관|독서|\blibrary\b/i, '책 읽기', 'library reading'],
    [/스포츠|운동|축구|\bsports?\b/i, '운동', 'sport'],
    [/기억|추억|\bmemory\b|\btime\b/i, '기억', 'memory time'],
    [/도시|거리|골목|\bcity\b|\bstreet\b/i, '도시', 'city street'],
    [/(?<![가-힣])밤|야경|\bnight\b/i, '밤', 'night'],
    [/얼굴|사람|인물|\bportrait\b|\bface\b/i, '사람', 'portrait face'],
    [/과학적?|생물학적?|의학|현미경|\bscien\w*|\bmedical\b|\bmicroscop\w*/i, '과학', 'scientific']
  ];

  // 소재: 눈에 보이는 물건과 생물. 이 낱말이 제목이나 태그에 있는 이미지만 보여 준다
  const things = [
    [/(?<![가-힣])오리(?!지널|엔)/, '오리', 'duck'], [/고양이|냥이/, '고양이', 'cat'], [/강아지|멍멍이/, '강아지', 'dog'], [/토끼/, '토끼', 'rabbit'], [/(?<![가-힣])곰(?!팡)|곰돌이/, '곰', 'bear'],
    [/호랑이/, '호랑이', 'tiger'], [/사자(?!성)/, '사자', 'lion'], [/여우/, '여우', 'fox'], [/늑대/, '늑대', 'wolf'], [/코끼리/, '코끼리', 'elephant'], [/원숭이/, '원숭이', 'monkey'], [/돼지/, '돼지', 'pig'], [/개구리/, '개구리', 'frog'], [/거북이?/, '거북이', 'turtle'],
    [/물고기|생선/, '물고기', 'fish'], [/고래/, '고래', 'whale'], [/상어/, '상어', 'shark'], [/문어/, '문어', 'octopus'], [/펭귄/, '펭귄', 'penguin'], [/비둘기/, '비둘기', 'pigeon'], [/부엉이|올빼미/, '부엉이', 'owl'], [/병아리|(?<![가-힣])닭/, '닭', 'chicken'], [/나비(?!넥)/, '나비', 'butterfly'], [/달팽이/, '달팽이', 'snail'], [/공룡/, '공룡', 'dinosaur'], [/(?<![가-힣])용(?=\s|이|을|의|$)/, '용', 'dragon'],
    [/해바라기/, '해바라기', 'sunflower'], [/장미/, '장미', 'rose'], [/튤립/, '튤립', 'tulip'], [/(?<![가-힣])꽃|\bflowers?\b/i, '꽃', 'flower'], [/선인장/, '선인장', 'cactus'], [/버섯/, '버섯', 'mushroom'],
    [/사과(?!하|드)/, '사과', 'apple'], [/딸기/, '딸기', 'strawberry'], [/레몬/, '레몬', 'lemon'], [/체리/, '체리', 'cherry'], [/토마토/, '토마토', 'tomato'], [/과일/, '과일', 'fruit'], [/피자/, '피자', 'pizza'], [/햄버거|버거/, '햄버거', 'burger'], [/아이스크림/, '아이스크림', 'ice cream'],
    [/커피|\bcoffee\b/i, '커피', 'coffee'], [/케이크/, '케이크', 'cake'], [/와인|\bwine\b/i, '와인', 'wine'], [/맥주|\bbeer\b/i, '맥주', 'beer'], [/향수|\bperfume\b/i, '향수', 'perfume'],
    [/하트/, '하트', 'heart'], [/(?<![가-힣])달(?=이|을|\s|빛)/, '달', 'moon'], [/태양|해님/, '태양', 'sun'], [/구름/, '구름', 'cloud'], [/무지개/, '무지개', 'rainbow'], [/불꽃/, '불꽃', 'fire'], [/(?<![가-힣])산(?=이|을|\s)/, '산', 'mountain'], [/바다|파도|\bocean\b/i, '바다', 'sea'],
    [/자전거/, '자전거', 'bicycle'], [/자동차/, '자동차', 'car'], [/기차/, '기차', 'train'], [/비행기/, '비행기', 'airplane'], [/로켓/, '로켓', 'rocket'], [/우산/, '우산', 'umbrella'], [/열쇠/, '열쇠', 'key'], [/시계/, '시계', 'clock'], [/모자(?!이크|라)/, '모자', 'hat'], [/신발|운동화/, '신발', 'shoe'], [/기타(?=를|가|\s)/, '기타', 'guitar'], [/피아노/, '피아노', 'piano'], [/카메라/, '카메라', 'camera'], [/전화기/, '전화기', 'telephone'],
    [/로봇/, '로봇', 'robot'], [/유령|귀신/, '유령', 'ghost'], [/해골/, '해골', 'skull'], [/천사/, '천사', 'angel'], [/악마/, '악마', 'devil'], [/우주인/, '우주인', 'astronaut'], [/(?<![가-힣])손(?=이|을|의|\s)(?!\s?글씨)/, '손', 'hand'], [/입술/, '입술', 'lips']
  ];
  // 소재를 어떤 그래픽으로 볼지: [한국어, 영어, V&A 종류]
  const formats = [['일러스트', 'illustration', 'illustration'], ['로고', 'logo', ''], ['캐릭터', 'character', 'toy'], ['포스터', 'poster', 'poster'], ['아이콘', 'icon', ''], ['스티커', 'sticker', 'badge'], ['패턴', 'pattern', 'furnishing fabric'], ['드로잉', 'drawing', 'drawing'], ['장난감', 'toy', 'toy'], ['판화', 'print', 'print'], ['벽화', 'street art', ''], ['도자기', 'ceramic', 'figure'], ['자수', 'embroidery', 'embroidery'], ['조각', 'sculpture', 'sculpture'], ['카드', 'card', 'card'], ['종이접기', 'origami', '']];

  // 빼기 표시: [표현, 앞으로 거슬러 볼 글자 수]
  const excludeMarks = [[/제외/g, 60], [/싫/g, 18], [/말고/g, 12], [/빼고|빼줘/g, 12], [/없이|없는/g, 10], [/아닌/g, 10], [/않/g, 6]];
  // 뺄 대상을 결과 제목에서 걸러낼 때 쓰는 낱말
  const excludeTitles = {
    scientific: ['microscop', 'scientific', 'medical', 'anatom', 'bacteria', 'specimen', 'mitosis', 'histolog', 'embryo', 'cells'],
    'editorial photography': ['photograph'], photograph: ['photograph']
  };

  // 검색 방향 넓히기
  const detours = {
    field: [
      ['도자기', 'ceramic', 'vase'], ['직물', 'textile pattern', 'furnishing fabric'], ['책 표지', 'book cover', 'book cover'],
      ['타일', 'tiles', 'tile'], ['음반', 'record sleeve', 'record sleeve'], ['성냥갑', 'matchbox label', 'matchbox'],
      ['장신구', 'jewellery', 'brooch'], ['의자', 'chair design', 'chair'], ['무대', 'stage set design', 'set design'],
      ['우표', 'postage stamp', 'postage stamp'], ['벽지', 'wallpaper', 'wallpaper'], ['부채', 'hand fan', 'fan'], ['장난감', 'toy design', 'toy']
    ],
    era: [
      ['바우하우스', 'bauhaus', 'bauhaus'], ['1960년대 사이키델릭', '1960s psychedelic', 'psychedelic'], ['아르데코', 'art deco', 'art deco'],
      ['1980년대 멤피스', 'memphis design 1980s', 'memphis'], ['구성주의', 'constructivist', 'constructivist'], ['아르누보', 'art nouveau', 'art nouveau'],
      ['일본 우키요에', 'ukiyo-e', 'ukiyo-e'], ['1950년대 모던', 'mid century modern', '1950s'], ['스위스 스타일', 'swiss style', 'swiss'],
      ['빅토리아 시대', 'victorian', 'victorian'], ['조선 시대', 'joseon dynasty', 'korean']
    ],
    material: [
      ['스테인드글라스', 'stained glass', 'stained glass'], ['종이 오리기', 'paper cut', 'paper cut'], ['자수', 'embroidery', 'embroidery'],
      ['목판화', 'woodblock print', 'woodcut'], ['네온', 'neon light', 'neon'], ['철사', 'wire sculpture', 'wire'],
      ['모자이크', 'mosaic', 'mosaic'], ['불어 만든 유리', 'blown glass', 'glass'], ['뜨개질', 'knitted', 'knitted'],
      ['옻칠', 'lacquerware', 'lacquer'], ['에나멜', 'enamel', 'enamel'], ['콘크리트', 'concrete', 'concrete']
    ],
    opposite: ['classic symmetrical', 'ornate', 'severe monochrome', 'minimal', 'raw handmade'],
    odd: ['bird nest', 'playing cards', 'fireworks', 'market stall', 'kites', 'knots', 'umbrella', 'shop window', 'keys', 'masks', 'weather map', 'paper airplane']
  };

  // 한국어 이름 붙이기 (엉뚱한 곳)
  const oddKo = {
    'soap bubbles': '비눗방울', 'cracked earth': '갈라진 땅', 'frog spawn': '개구리알', 'river delta': '강 하구', 'marbled paper': '마블링 종이',
    'tree rings': '나이테', 'full moon': '보름달', plates: '접시', 'clock face': '시계판', 'bicycle wheel': '자전거 바퀴',
    seashell: '조개껍데기', 'sand dunes': '모래 언덕', seaweed: '해초', smoke: '연기', 'topographic map': '등고선 지도',
    crystal: '수정', honeycomb: '벌집', kite: '연', quilt: '퀼트', 'parquet floor': '쪽마루', tiles: '타일', windows: '창문', chessboard: '체스판', 'woven basket': '바구니',
    beadwork: '구슬 공예', dice: '주사위', constellation: '별자리', ladybird: '무당벌레', braille: '점자',
    zebra: '얼룩말', 'ploughed field': '밭고랑', 'railway tracks': '철길', awning: '차양', 'sheet music': '악보',
    fireworks: '불꽃놀이', comet: '혜성', snowflake: '눈송이', chandelier: '샹들리에', sequins: '스팽글',
    'pressed flowers': '압화', mushroom: '버섯', coral: '산호', herbarium: '식물 표본', 'seed packet': '씨앗 봉투',
    'toy animals': '동물 장난감', carousel: '회전목마', weathervane: '풍향계', 'cave painting': '동굴 벽화', puppet: '꼭두각시',
    'children drawing': '아이 그림', chalkboard: '칠판', sketchbook: '스케치북', graffiti: '그라피티', embroidery: '자수',
    'stained glass': '스테인드글라스', 'tissue paper': '습자지', sunglasses: '선글라스', 'shadow puppet': '그림자 인형', 'x-ray flower': '꽃 엑스레이',
    'spider web': '거미줄', knots: '매듭', 'subway map': '지하철 노선도', lace: '레이스', 'tree roots': '나무뿌리',
    windmill: '풍차', 'spinning top': '팽이', 'mobile sculpture': '모빌', dancers: '무용수', waves: '파도',
    origami: '종이접기', 'pop-up book': '팝업북', cake: '케이크', masks: '가면', 'building blocks': '블록',
    'snow landscape': '눈밭', 'paper cut silhouette': '종이 실루엣', 'moon jar': '달항아리', shadow: '그림자', window: '창문',
    'patchwork quilt': '조각보', scrapbook: '스크랩북', mosaic: '모자이크', 'market stall': '시장 좌판', 'stamp collection': '우표첩',
    'cross stitch': '십자수', 'knitting pattern': '뜨개 도안', tapestry: '태피스트리',
    telephone: '전화기', 'alphabet blocks': '글자 블록', postcards: '엽서', 'sign language': '수어', 'theatre masks': '연극 가면',
    'bird nest': '새 둥지', 'playing cards': '트럼프 카드', kites: '연', umbrella: '우산', 'shop window': '가게 진열창', keys: '열쇠', 'weather map': '일기도', 'paper airplane': '종이비행기'
  };
  const oppositeKo = {
    'single solid shape': '덩어리 하나', angular: '각진', 'rigid grid': '딱딱한 격자', 'organic hand drawn': '손으로 그린 곡선', 'scattered collage': '흩어진 콜라주',
    'solid color blocks': '꽉 찬 색면', 'solid silhouette': '까만 실루엣', 'matte shadow': '빛 없는 그림자', mechanical: '기계적인', architecture: '건축물', 'precise technical drawing': '정밀한 도면',
    'flat single layer': '한 겹으로 납작한', 'isolated object': '홀로 놓인', 'still life': '멈춰 있는', 'flat graphic': '납작한', 'dense maximalist': '빽빽한', 'single object': '단 하나', 'smooth gradient': '매끄러운', silence: '침묵',
    classic: '고전적인', 'ornate maximalist': '화려한', minimal: '단순한', 'sharp angular': '날카로운', 'loud vibrant': '시끄러운', 'cold industrial': '차가운 공업', severe: '엄격한', solemn: '엄숙한', delicate: '섬세한', 'raw punk': '거친 펑크',
    documentary: '기록 사진 같은', 'bright pastel': '밝은 파스텔', 'dark monochrome': '어두운 흑백', multicolor: '여러 색', monochrome: '흑백', futuristic: '미래적인', 'folk craft': '민속 공예', synthetic: '인공적인', modernist: '모더니즘', refined: '정제된', 'still quiet': '고요한', 'familiar everyday': '익숙한 일상', 'crowded festive': '북적이는',
    'classic symmetrical': '고전적인 대칭', ornate: '화려한 장식', 'severe monochrome': '엄격한 흑백', 'raw handmade': '거친 손맛'
  };

  // 미술관은 '실험적인'보다 '추상', '늘어나는'보다 '거품'으로 정리돼 있다
  const museum = {
    'multiplying shapes': 'circles', 'organic curves': 'scroll', 'modular grid': 'geometric', 'dots halftone': 'spots', 'line stripes': 'striped', 'star sparkle': 'star',
    botanical: 'floral', 'hand drawn': 'sketch', 'overlapping transparent': 'transparent', 'connected network': 'interlaced', kinetic: 'dancing', sculptural: 'relief',
    'negative space': 'silhouette', pixel: 'check', 'speech bubble': 'speech', experimental: 'abstract', minimal: 'plain', 'surreal dreamy': 'surrealist', 'bright pastel': 'bright',
    'traditional korean': 'korean', 'chrome metal': 'metal', 'embroidered fabric': 'embroidered', playful: 'comic', energetic: 'dancing', vintage: '1930s', futuristic: '1960s',
    'social club': 'club', 'hobby games': 'game', 'bakery confectionery': 'confectionery', 'library reading': 'reading', 'city street': 'street', 'portrait face': 'portrait'
  };

  // Openverse는 짧은 두 낱말일 때 가장 정확하다
  const short = { 'logo design': 'logo', 'brand identity': 'branding', 'poster design': 'poster', 'packaging design': 'packaging', 'book cover design': 'book cover', 'editorial design': 'magazine layout', 'invitation card design': 'invitation', 'album cover design': 'album cover', 'website design': 'web design', 'app interface design': 'interface', 'character design': 'character', 'motion graphics': 'animation', 'exhibition design': 'exhibition', 'editorial photography': 'photography', 'fashion design': 'fashion', 'merchandise design': 'sticker', 'signage pictogram': 'signage', 'product design': 'product', 'pattern design': 'pattern', 'graphic design': 'poster' };
  // 영어 검색어에 이 낱말이 있으면 V&A에서는 이런 종류의 물건을 본다
  const types = [[/posters?\b|typograph|lettering|graphic|flyer|web|ui\b/, 'poster'], [/logo|badge|emblem|sticker|icon/, 'badge'], [/packag|bottle|box\b/, 'packaging'], [/brand|identity|stationery/, 'trade card'], [/book/, 'book cover'], [/magazine|editorial|zine/, 'magazine'], [/album|record|vinyl/, 'record sleeve'], [/invitation/, 'invitation'], [/textile|pattern|fabric/, 'furnishing fabric'], [/chair|furniture/, 'chair'], [/fashion|dress|outfit/, 'dress'], [/photo/, 'photograph'], [/ceramic|vase/, 'vase'], [/stage|exhibition|installation/, 'set design'], [/stained glass/, 'stained glass'], [/wallpaper/, 'wallpaper'], [/toy|mascot|character/, 'toy']];
  // 무드보드에 섞이면 안 되는 것
  const block = /nazi|nsdap|swastika|hitler|\bss[- ]uniform|holocaust|lynch|execution|corpse|cadaver|autops|\bnudes?\b|naked|erotic|porn|genital|massacre|beheading/i;

  const stop = /^(커버|매개|매개로|주제|주제로|바탕|중심|요소|그리고|그런데|하지만|나는|내가|우리|저는|뭔가|어떤|이런|그런|저런|같은|같이|처럼|느낌|느낌의|느낌으로|스타일|스타일의|디자인|디자인의|레퍼런스|이미지|아이디어|시스템|작업|과제|프로젝트|위한|위해|대한|하는|되는|있는|보이는|보이고|쓰고|싶어|싶고|싶다|싶은|찾고|찾아|찾아줘|만들|만들고|너무|조금|아주|정말|매우|좀|더|것|것처럼|하나의|하나|여러|들어간|들어가는|사용한|활용한|콘셉트|컨셉|무드|분위기|분위기의|제외|제외하고|말고|빼고|없이|아닌)$/;

  return { fields, forms, moods, materials, subjects, things, formats, excludeMarks, excludeTitles, detours, oddKo, oppositeKo, museum, short, types, block, stop };
})();
