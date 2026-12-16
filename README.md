# MOODIVE 무다이브

무드를 찾지 말고, 빠져들어. 아이디어나 ChatGPT 대화를 넣으면 무드보드 한 장으로 펼쳐 주는 장치입니다.

- 열기: https://darlmklm.github.io/moodive/
- 설명: [제품설명서.md](제품설명서.md)

| 파일 | 내용 |
| --- | --- |
| `index.html` | 화면 뼈대 |
| `styles.css` | 모양 |
| `words.js` | 한국어 낱말 사전, 검색 방향, 차단 낱말. 낱말을 더하려면 여기만 고치면 됩니다 |
| `app.js` | 글 읽기, 검색어 정리, 이미지 모으기, 담은 무드 |

설치나 빌드가 필요 없고 비밀 키도 쓰지 않습니다. 내 컴퓨터에서 볼 때는 이 폴더에서 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000`을 여세요. 글꼴은 Wanted Sans(OFL 1.1)이고, 이미지의 권리는 각 출처에 있습니다.
