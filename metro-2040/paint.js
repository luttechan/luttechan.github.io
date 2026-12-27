"use strict";
const svgNS="http://www.w3.org/2000/svg";
const fontStack='Pretendard, "Wanted Sans", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const ink="#182239", faint="#62718A", paper="#fff";
const round=x=>Math.round(x*100)/100;
const fmt=xy=>xy.map(round).join(" ");
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const starStations={
 s:names("서울역 강남 홍대입구 인천 잠실 여의도 용산 수원 김포공항 청량리 노원 대곡 사당 인천공항2터미널 동탄 부평 일산 연신내 판교 천호 의정부 춘천 신도림 정자 왕십리 동대문 공덕 종로3가 신림 안양 안산 계양 미사 하남시청 여주 영등포구청 군자 고속터미널 광명 송도달빛축제공원 삼각지 노량진 회기 성수 오이도 신창 역삼"),
 b:names("서면 부산역 노포 사상 해운대 수영 동래 하단 태화강 덕천 양산 벡스코 대저 연산 장산 부전 울산역 김해시청 공항 교대 거제 가야대 기장 미남 남포"),
 d:names("반월당 동대구역 서대구 청라언덕 명덕 대구역 하양 수성구민운동장 용지 영남대 범어 교대 구미 원대 설화명곡 칠곡경대병원 계명대"),
 c:names("대전역 정부청사 유성온천 용두 서대전 신탄진 계룡 오정 반석 판암 서대전네거리 대동 대전복합터미널 시청 관저네거리"),
 g:names("광주송정역 상무 남광주 중흥삼거리 첨단 전주 익산 평동 시청 양산동 소태 공항 백운광장 금남로4가"),
 j:names("제주항 제주공항 제주고 동문시장 제주도청 노형오거리")
};
const nick={인천공항2터미널:"인천공항T2",인천공항1터미널:"인천공항T1",디지털미디어시티:"DMC",동대문역사문화공원:"동대문역사문화공원",대전역_혁신도시:"대전역"};
const onlyShort={인천공항2터미널:"인천공항",송도달빛축제공원:"송도달빛축제공원",다대포해수욕장:"다대포해수욕장",정부과천청사:"정부과천청사"};
const labelSides={
 "s:호구포":[0,1],"s:인천논현":[0,-1],
 "c:정부청사":[-1,-1],"c:오정":[1,-1],"c:샘머리공원":[0,-1],
 "d:동대구역":[-1,-1],"b:태화강":[-1,1],"b:하단":[-1,-1],"b:서면":[1,-1]
};
const badgeDest={
 s1:"연천 인천 신창",s2:"성수 당산",s3:"대화 오금",s4:"진접 오이도",s5:"방화 하남검단산 마천",s6:"신내 응암",s7:"장암 석남",s8:"별내 모란",s9:"개화 중앙보훈병원",
 sga:"운정중앙 동탄",sarex:"인천공항2터미널",sgj:"임진강 지평",sgc:"춘천",ssb:"원인재 기흥",ssn:"광교",sgg:"여주",ssh:"원시",
 si1:"송도달빛축제공원",si2:"검단오류",sgp:"양촌",ssl:"관악산",sev:"전대·에버랜드",sui:"북한산우이",sug:"탑석",
 b1:"다대포해수욕장 노포",b2:"장산 양산",b3:"대저 수영",b4:"안평",bg:"가야대",be:"태화강",b5:"하단",by:"북정",bu1:"신복교차로",bje:"월평리",buu:"울산역",
 d1:"설화명곡 하양",d2:"문양 영남대",d3:"칠곡경대병원 용지",dgm:"구미 경산",dind:"대구국가산단",
 c1:"판암 반석",c2:"연축",cc:"신탄진",g1:"평동 녹동",g2:"유덕 중흥삼거리",gjb:"군산",j1:"제주항",sgb:"마석 인천대입구",sgt:"덕정 수원",sdb:"상계",sdh:"부천대장",smm:"면목",
 swir:"위례중앙",sin:"안양농수산물시장",sgy:"고양시청",str:"방교동"
};
const breaks={
  센텀시티:"센텀 시티",샘머리공원:"샘머리 공원",
  의왕시청:"의왕 시청",대모산입구:"대모산 입구",
  "대전역(혁신도시)":"대전역 (혁신도시)",테크노폴리스:"테크노 폴리스",신복교차로:"신복 교차로",정관신도시:"정관 신도시",
  도마네거리:"도마 네거리",관저네거리:"관저 네거리",정림삼거리:"정림 삼거리",가수원네거리:"가수원 네거리",진잠네거리:"진잠 네거리",원앙네거리:"원앙 네거리",
  운천저수지:"운천 저수지",풍금사거리:"풍금 사거리",노형오거리:"노형 오거리",신정네거리:"신정 네거리",미아사거리:"미아 사거리",
  영등포구청:"영등포 구청",남부터미널:"남부 터미널",별내별가람:"별내 별가람",광명사거리:"광명 사거리",신대방삼거리:"신대방 삼거리",
  남한산성입구:"남한산성 입구",검단호수공원:"검단 호수공원",청라국제도시:"청라 국제도시",암사역사공원:"암사 역사공원",
  부평삼거리:"부평 삼거리",문학경기장:"문학 경기장",가정중앙시장:"가정 중앙시장",서부여성회관:"서부 여성회관",석천사거리:"석천 사거리",
  신둔도예촌:"신둔 도예촌",의정부시청:"의정부 시청",단대오거리:"단대 오거리",간석오거리:"간석 오거리",
  삼산체육관:"삼산 체육관",삼양사거리:"삼양 사거리",효창공원앞:"효창 공원앞",숭실대입구:"숭실대 입구",한성대입구:"한성대 입구",
  아시아드경기장:"아시아드 경기장",공항화물청사:"공항 화물청사",한국항공대:"한국 항공대",경전철의정부:"경전철 의정부",차량기지임시승강장:"차량기지 임시승강장",
  "시청·용인대":"시청· 용인대","4.19민주묘지":"4.19 민주묘지",용인중앙시장:"용인 중앙시장",청라국제업무단지:"청라국제 업무단지",안양농수산물시장:"안양 농수산물시장",
  수성중사거리:"수성중 사거리",김포한강2:"김포 한강2",신검단중앙:"신검단 중앙",하남검단산:"하남 검단산",청량리:"청량리",
  다대포해수욕장:"다대포 해수욕장",부산대양산캠퍼스:"부산대 양산캠퍼스","국제금융센터·부산은행":"국제금융센터 ·부산은행",
  "경성대·부경대":"경성대 ·부경대",서부산유통지구:"서부산 유통지구",괘법르네시떼:"괘법 르네시떼",반여농산물시장:"반여 농산물시장",
  울산대:"울산대",동부산관광단지:"동부산 관광단지",오륙도해맞이공원:"오륙도 해맞이공원",
  칠곡경대병원:"칠곡 경대병원",대구한의대병원:"대구한의대 병원",성서산업단지:"성서 산업단지",수성구민운동장:"수성구민 운동장",
  대구국가산단:"대구 국가산단",서부정류장:"서부 정류장",어린이세상:"어린이 세상",대전복합터미널:"대전복합 터미널",
  서대전네거리:"서대전 네거리",대전시립박물관:"대전시립 박물관",국립중앙과학관:"국립중앙 과학관",오정농수산물시장:"오정 농수산물 시장",
  둔산선사유적지:"둔산 선사유적지",버드내네거리:"버드내 네거리",김대중컨벤션센터:"김대중 컨벤션센터",
  "학동·증심사입구":"학동·증심사 입구",월드컵경기장:"월드컵 경기장",새만금수변도시:"새만금 수변도시",풍암호수공원:"풍암 호수공원",
  기독병원입구:"기독병원 입구",광주송정역:"광주 송정역",광주역:"광주역",중흥삼거리:"중흥 삼거리",동대문역사문화공원:"동대문역사 문화공원",
  고속터미널:"고속 터미널",디지털미디어시티:"디지털 미디어시티",종합운동장:"종합 운동장",올림픽공원:"올림픽 공원",종로3가:"종로 3가",을지로3가:"을지로 3가",을지로4가:"을지로 4가",
  가산디지털단지:"가산 디지털 단지",구로디지털단지:"구로 디지털단지",송도달빛축제공원:"송도 달빛축제 공원",국제업무지구:"국제 업무지구",지식정보단지:"지식정보 단지",
  부천종합운동장:"부천종합 운동장",정부과천청사:"정부 과천청사",성신여대입구:"성신여대 입구",서울대벤처타운:"서울대 벤처타운",남동인더스파크:"남동 인더스파크",
  인천공항1터미널:"인천공항 1터미널",인천공항2터미널:"인천공항 2터미널",인천대공원:"인천 대공원",경인교대입구:"경인교대 입구",경기도청북부청사:"경기도청 북부청사",
  압구정로데오:"압구정 로데오",총신대입구:"총신대입구 (이수)",양재시민의숲:"양재 시민의숲",청계산입구:"청계산 입구",수원월드컵경기장:"수원 월드컵경기장",
  서울지방병무청:"서울지방 병무청","전대·에버랜드":"전대· 에버랜드",북한산보국문:"북한산 보국문",중앙보훈병원:"중앙 보훈병원",장자호수공원:"장자 호수공원"
};
function splitName(e,small){
  if(small||e.text.length<4)return [e.text];
  const name=breaks[e.text]||breaks[e.n];
  if(name)return name.split(" ");
  if(e.text.length<5)return [e.text];
  const i=e.text.length<7?e.text.length-2:Math.ceil(e.text.length/2);
  return [e.text.slice(0,i),e.text.slice(i)];
}
const shortLines={
 s:names("s1 s2 s3 s4 s5 s6 s7 s8 s9 sga sarex sgj sgc ssb ssn si1 si2 sgg ssh"),
 b:names("b1 b2 b3 b4 bg be bu1"),d:names("d1 d2 d3 dgm"),c:names("c1 c2 cc"),g:names("g1 g2 gjb"),j:["j1"]
};
// 환승역과 주요 기점의 영문 표기. 작은 화면에서는 한글만 남긴다.
const latinNames={
 "서울역":"Seoul Station","시청":"City Hall","종로3가":"Jongno 3-ga","을지로3가":"Euljiro 3-ga","을지로4가":"Euljiro 4-ga",
 동대문:"Dongdaemun",동대문역사문화공원:"Dongdaemun History & Culture Park",동묘앞:"Dongmyo",신당:"Sindang",충무로:"Chungmuro",명동:"Myeong-dong",
 홍대입구:"Hongik Univ.",신림:"Sillim",신도림:"Sindorim",여의도:"Yeouido",공덕:"Gongdeok",왕십리:"Wangsimni",회기:"Hoegi",노량진:"Noryangjin",
 강남:"Gangnam",교대:"Seoul Nat'l Univ. of Education",총신대입구:"Isu",양재:"Yangjae",도곡:"Dogok",잠실:"Jamsil",성수:"Seongsu",건대입구:"Konkuk Univ.",
 삼성:"Samseong",선릉:"Seolleung",압구정:"Apgujeong",수서:"Suseo",사당:"Sadang",동작:"Dongjak",청량리:"Cheongnyangni",종합운동장:"Sports Complex",
 용산:"Yongsan",이촌:"Ichon",인천:"Incheon",수원:"Suwon",대곡:"Daegok",김포공항:"Gimpo Int'l Airport",연신내:"Yeonsinnae",합정:"Hapjeong",
 노원:"Nowon",강동:"Gangdong",천호:"Cheonho",고속터미널:"Express Bus Terminal",삼각지:"Samgakji",가락시장:"Garak Market",광명:"Gwangmyeong",
 디지털미디어시티:"Digital Media City",부평:"Bupyeong",판교:"Pangyo",정자:"Jeongja",춘천:"Chuncheon",동탄:"Dongtan",강남구청:"Gangnam-gu Office",
 서면:"Seomyeon",부산역:"Busan Station",사상:"Sasang",수영:"Suyeong",해운대:"Haeundae",벡스코:"BEXCO",거제:"Geoje",덕천:"Deokcheon",
 동래:"Dongnae",미남:"Minam",노포:"Nopo",부전:"Bujeon",연산:"Yeonsan",대저:"Daejeo",양산:"Yangsan",하단:"Hadan",장산:"Jangsan",
 태화강:"Taehwagang",기장:"Gijang",가야대:"Kaya Univ.",북정:"Bukjeong",북울산:"Bugulsan",안평:"Anpyeong",다대포해수욕장:"Dadaepo Beach",
 반월당:"Banwoldang",동대구역:"Dongdaegu Station",청라언덕:"Cheongna Hill",명덕:"Myeongdeok",수성구민운동장:"Suseong District Stadium",
 대구역:"Daegu Station",서대구:"Seodaegu",영남대:"Yeungnam Univ.",하양:"Hayang",범어:"Beomeo",문양:"Munyang",구미:"Gumi",경산:"Gyeongsan",
 대전역:"Daejeon Station",정부청사:"Government Complex Daejeon",유성온천:"Yuseong Spa",서대전네거리:"Seodaejeon Negeori",대동:"Dae-dong",중리:"Jungni",
 오정:"Ojeong",서대전:"Seodaejeon",계룡:"Gyeryong",반석:"Banseok",판암:"Panam",신탄진:"Sintanjin",대전복합터미널:"Daejeon Bus Terminal",
 광주송정역:"Gwangju Songjeong Station",상무:"Sangmu",남광주:"Namgwangju",중흥삼거리:"Jungheung Samgeori",첨단:"Cheomdan",평동:"Pyeongdong",
 소태:"Sotae",녹동:"Nokdong",공항:"Airport",전주:"Jeonju",익산:"Iksan",군산:"Gunsan",백운광장:"Baegun Square",금남로4가:"Geumnamno 4-ga",
 제주항:"Port of Jeju",제주공항:"Jeju Int'l Airport",동문시장:"Dongmun Market",제주도청:"Jeju Provincial Office",노형오거리:"Nohyeong Ogeori",제주고:"Jeju High School"
};
// 영문은 상세 배율에서 한글 역명 아래에 보조 표기한다.
const regionEnglish = {};
function setEnglish(lineId,translation) {
  const l=lineById.get(lineId),path=l.paths[0],words=translation.split("|");
  if(words.length!==path.length)throw Error(lineId+" 영문명 수 "+words.length+" / "+path.length);
  const area=regionEnglish[l.zone]??={};
  path.forEach((n,i)=>area[n]=words[i]);
}
setEnglish("b1","Dadaepo Beach|Dadaepo Harbor|Natgae|Sinjangnim|Jangnim|Dongmae|Sinpyeong|Hadan|Dangni|Saha|Goejeong|Daeti|Seodaesin|Dongdaesin|Toseong|Jagalchi|Nampo|Jungang|Busan Station|Choryang|Busanjin|Jwacheon|Beomil|Beomnaegol|Seomyeon|Bujeon|Yangjeong|City Hall|Yeonsan|Nat'l Univ. of Education|Dongnae|Myeongnyun|Oncheonjang|Pusan Nat'l Univ.|Jangjeon|Guseo|Dusil|Namsan|Beomeosa|Nopo");
setEnglish("b2","Jangsan|Jung-dong|Haeundae|Dongbaek|BEXCO|Centum City|Millak|Suyeong|Gwangan|Geumnyeonsan|Namcheon|Kyungsung Univ. · Pukyong Nat'l Univ.|Daeyeon|Motgol|Jigegol|Munhyeon|Int'l Finance Center · Busan Bank|Jeonpo|Seomyeon|Buam|Gaya|Dongeui Univ.|Gaegeum|Naengjeong|Jurye|Gamjeon|Sasang|Deokpo|Modeok|Mora|Gunam|Gumyeong|Deokcheon|Sujeong|Hwamyeong|Yulli|Dongwon|Geumgok|Hopo|Jeungsan|Pusan Nat'l Univ. Yangsan Campus|Namyangsan|Yangsan");
setEnglish("b3","Suyeong|Mangmi|Baesan|Mulmangol|Yeonsan|Geoje|Sports Complex|Sajik|Minam|Mandeok|Namsanjeong|Sukdeung|Deokcheon|Gupo|Gangseo-gu Office|Sports Park|Daejeo");
setEnglish("b4","Minam|Dongnae|Suan|Nangmin|Chungnyeolsa|Myeongjang|Seo-dong|Geumsa|Banyeo Agricultural Market|Seokdae|Youngsan Univ.|Witbansong|Gochon|Anpyeong");
setEnglish("bg","Sasang|Gwaebeop Renecite|Seobusan Yutongjigu|Gimhae Int'l Airport|Deokdu|Deunggu|Daejeo|Pyeonggang|Daesa|Buram|Jinae|Gimhae College|Inje Univ.|Gimhae City Hall|Buwon|Bonghwang|Royal Tomb of King Suro|Museum|Yeonji Park|Presbyterian Univ.|Kaya Univ.");
setEnglish("be","Bujeon|Geoje|Nat'l Univ. of Education|Dongnae|Allak|Busanwondong|Jaesong|Centum|BEXCO|Sinhaeundae|Songjeong|OSIRIA|Gijang|Ilgwang|Jwacheon|Wollae|Seosaeng|Namchang|Mangyang|Deokha|Gaewoonpo|Taehwagang");
setEnglish("d1","Seolhwa Myeonggok|Hwawon|Daegok|Jincheon|Wolbae|Sangin|Wolchon|Songhyeon|Seobu Bus Terminal|Daemyeong|Anjirang|Hyeonchungno|Yeungnam Univ. Medical Center|Nat'l Univ. of Education|Myeongdeok|Banwoldang|Jungangno|Daegu Station|Chilseong Market|Sincheon|Dongdaegu Station|Dong-gu Office|Ayanggyo|Dongchon|Haean|Bangchon|Yonggye|Yulha|Singi|Banyawol|Gaksan|Ansim|Daegu Haany Univ. Hospital|Buho|Hayang");
setEnglish("d2","Munyang|Dasa|Daesil|Gangchang|Keimyung Univ.|Seongseo Industrial Complex|Igok|Yongsan|Jukjeon|Gamsam|Duryu|Naedang|Bangogae|Cheongna Hill|Banwoldang|Kyungpook Nat'l Univ. Hospital|Daegu Bank|Beomeo|Suseong-gu Office|Manchon|Damti|Yeonho|Grand Park|Gosan|Sinmae|Sawol|Jeongpyeong|Imdang|Yeungnam Univ.");
setEnglish("d3","Chilgok Kyungpook Nat'l Univ. Medical Center|Hakjeong|Palgeo|Dongcheon|Chilgok Unam|Guam|Taejeon|Maecheon|Maecheon Market|Paldal|Gongdan|Manpyeong|Paldal Market|Wondae|Buk-gu Office|Dalseong Park|Seomun Market|Cheongna Hill|Namsan|Myeongdeok|Geondeulbawi|Daebonggyo|Suseong Market|Suseong District Stadium|Children's World|Hwanggeum|Suseong Lake|Jisan|Beommul|Yongji");
setEnglish("dgm","Gumi|Sagok|Buksam|Waegwan|Seodaegu|Daegu Station|Dongdaegu Station|Gyeongsan");
setEnglish("c1","Panam|Sinheung|Dae-dong|Daejeon Station|Jungangno|Jung-gu Office|Seodaejeon Negeori|Oryong|Yongmun|Tanbang|City Hall|Government Complex Daejeon|Galma|Wolpyeong|Gapcheon|Yuseong Spa|Guam|National Cemetery|World Cup Stadium|Noeun|Jijok|Banseok");
setEnglish("g1","Nokdong|Sotae|Hakdong · Jeungsimsa|Namgwangju|Culture Complex|Geumnamno 4-ga|Geumnamno 5-ga|Yangdong Market|Dolgogae|Nongseong|Hwajeong|Ssangchon|Uncheon|Sangmu|Kimdaejung Convention Center|Airport|Songjeong Park|Gwangju Songjeong Station|Dosan|Pyeongdong");
setEnglish("g2","City Hall|Chipyeong|Sangmu|Uncheon Reservoir|Geumho|Punggeum Sageori|World Cup Stadium|Pungam Lake Park|Geumdangsan Entrance|Mudeung Market|Baegun Square|Christian Hospital|Bangnim|Namgwangju|Chosun Univ.|Courthouse|Sansu|Gwangju Nat'l Univ. of Education|Jungheung Samgeori");
function romanized(z,n) {
  if(regionEnglish[z]?.[n])return regionEnglish[z][n];
  if(n==="교대"&&z!=="s")return "Nat'l Univ. of Education";
  if(n==="종합운동장"&&z==="b")return "Sports Complex";
  return latinNames[n];
}
function arrangement(width,height,zone,mobile=false,orientation=null) {
  const boards=[],national=zone==="all";
  function put(z,x,y,w,h) {
    const [mw,mh]=artboards[z], [ox,oy]=maps[z].origin||[0,0];
    const mx=national?Math.min(10,w*.026):Math.min(34,w*.076);
    const my=national?Math.min(10,h*.06):Math.min(24,h*.072);
    const head=national?clamp(Math.min(h*.122,w*.106),28,40):0;
    const rotated=!national&&(orientation??(mobile&&h>1.29*w));
    const scale=Math.max(.01,Math.min((w-2*mx)/(rotated?mh:mw),(h-2*my-head)/(rotated?mw:mh)));
    const left=x+(w-(rotated?-mh:mw)*scale)/2-(rotated?-oy:ox)*scale;
    const top=y+head+(h-head-(rotated?mw:mh)*scale)/2-(rotated?ox:oy)*scale;
    boards.push({z,x,y,w,h,head,rotated,sx:scale,sy:scale,left,top});
  }
  if(!national){put(zone,0,0,width,height);return boards}
  const cols=mobile&&width<620?1:width/height<1.18||width<830?2:3,rows=Math.ceil(6/cols);
  const pad=mobile?16:clamp(width*.024,18,38);
  const gap=mobile?17:clamp(width*.032,18,50),gy=mobile?18:clamp(height*.018,13,26);
  const w=(width-2*pad-gap*(cols-1))/cols;
  const h=cols===1?clamp(w*.84+45,270,446):Math.max(192,(height-gy*(rows-1)-15)/rows);
  Object.keys(regions).forEach((z,i)=>put(z,pad+(i%cols)*(w+gap),9+Math.floor(i/cols)*(h+gy),w,h));
  return boards;
}
function zoomBoard(board,zoom){
  const result={};
  for(const k of Object.keys(board))result[k]=typeof board[k]==="number"?board[k]*zoom:board[k];
  return result;
}
const ptAt=(b,p)=>b.rotated?[b.left-p[1]*b.sx,b.top+p[0]*b.sy]:[b.left+p[0]*b.sx,b.top+p[1]*b.sy];
const measureCtx=document.createElement("canvas").getContext("2d");
const textWidths=new Map();
function measure(text,size,weight=650){
  const k=weight+"|"+text;
  if(!textWidths.has(k)){
    measureCtx.font=weight+" 100px "+fontStack;
    textWidths.set(k,measureCtx.measureText(text).width/100);
  }
  return textWidths.get(k)*size;
}
function svgText(x,y,text,size,weight=650,fill=ink,extra=""){
  return '<text x="'+round(x)+'" y="'+round(y+size*.343)+'" font-size="'+round(size)+'" font-weight="'+weight+'" text-anchor="middle" fill="'+fill+'" '+extra+'>'+esc(text)+'</text>';
}
const rect=(x,y,w,h,r,d)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(w)+'" height="'+round(h)+'" rx="'+round(r)+'" '+d+'/>';
const circle=(p,r,d)=>'<circle cx="'+round(p[0])+'" cy="'+round(p[1])+'" r="'+round(r)+'" '+d+'/>';
// Index text, line samples and station symbols in small tiles for label placement.
class Space{
  constructor(){this.cells=new Map()}
  each(a,fn){
    const edge=36;
    for(let i=Math.floor(a[0]/edge);i<=Math.floor(a[2]/edge);i++){
      for(let j=Math.floor(a[1]/edge);j<=Math.floor(a[3]/edge);j++)if(fn(i*40000+j))return true;
    }return false;
  }
  insert(a,k=5){
    const b=[...a,k];this.each(a,key=>{let cell=this.cells.get(key);if(!cell)this.cells.set(key,cell=[]);cell.push(b)});
  }
  hit(a,min=0){
    return this.each(a,key=>{
      const cell=this.cells.get(key);if(!cell)return false;
      for(const b of cell)if(b[4]>=min&&b[0]<a[2]&&a[0]<b[2]&&b[1]<a[3]&&a[1]<b[3])return true;
    });
  }
}
function box(p,w,h=w){return [p[0]-w/2,p[1]-h/2,p[0]+w/2,p[1]+h/2]}
function drawBoard(b,options){
  const {national,selected,focus,showLabels=true,visible}=options;
  const {z}=b;
  const scale=b.sx*(z==="s"?2.16:1),small=national&&b.w<620;
  const detailed=scale>.75,fine=scale>1.16;
  const unit=clamp((b.w/415)**.20,.86,1.40);
  const visibleHere=visible.filter(l=>l.zone===z);
  const crowded=visibleHere.reduce((n,l)=>n+l.paths.reduce((s,p)=>s+p.length,0),0)>310;
  const lw=(options.print?(crowded?(national?.79:1.31):1.35):1)*clamp((small?3.35:4.35)*unit*(crowded?clamp(.60+scale*.39,.69,1):1),1.8,8.5);
  const fs=(options.print?(crowded?(national?.72:1.03):1.17):1)*clamp((small?11.7:11.05)*unit*(crowded?clamp(.74+scale*.26,.84,1):1),9.9,16.5);
  const aux=l=>z==="s"&&!/^s[1-9]$/.test(lineRoot(l).id);
  const outerAlpha=small?clamp(scale+.18,.31,.82):clamp(.55+scale*.84,.72,1);
  const target=selected&&selected.zone===z?selected:null;
  const root=target&&lineRoot(target);
  const active=visibleHere;
  const muted=l=>target&&l!==target&&!(target===root&&lineRoot(l)===target);
  const hot=l=>target&&!muted(l);
  const project=p=>ptAt(b,p);
  const space=new Space(), nodes=new Map();
  const fg=[],labels=[],bg=[],dots=[],badges=[],heading=[];
  const zoneAttr=' data-zone="'+z+'"';
  if(national){
    const title=regions[z].name,tx=b.x+3,ty=b.y+b.head*.55;
    const size=clamp(16.6*unit,15.2,24);
    const w=measure(title,size,790),ex=tx+w+15;
    heading.push('<g data-region="'+z+'" class="area-link">'+rect(tx-3,ty-16,b.w,32,5,'fill="transparent"')+
      '<path d="M'+round(ex+18)+' '+round(ty)+'H'+round(b.x+b.w)+'" stroke="#E1E6EE" stroke-width="1"/>'+
      svgText(tx+w/2,ty,title,size,790,ink,'letter-spacing="-.45"')+
      '<path d="M'+round(ex-4)+' '+round(ty+4)+'l8 -8m-8 0h8v8" fill="none" stroke="#8491a5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></g>');
    space.insert([b.x,b.y,b.x+w+29,ty+15]);
  }
  if(!active.length){
    const message=z==="j"&&options.year<2035&&options.future?"2035년 운행 목표":"표시할 노선이 없습니다";
    return heading.join("")+svgText(b.x+b.w/2,b.y+b.h/2,message,14,600,faint);
  }
  const routes=active.slice().sort((a,c)=>{
    const rank=l=>hot(l)?6:l.year===0?(aux(l)?3:l.id==="s2"?5:4):l.year?2:1;
    return rank(a)-rank(c);
  });
  for(const l of routes){
    const planned=l.year!==0,pending=l.year===null,quiet=muted(l),highlight=hot(l);
    const color=l.color;
    const outer=aux(l)&&!highlight;
    const weight=lw*(highlight?1.24:pending?.58:planned?.96:1)*(outer?.7:1);
    const opacity=quiet?.13:highlight?1:(pending?.68:1)*(outer?outerAlpha:1);
    const gap=pending?' stroke-dasharray="'+round(weight*1.25)+' '+round(weight*1.95)+'"':"";
    const layer=quiet?bg:fg;
    for(const t of l.tracks){
      const d=t.shape.path(b);
      const attrs='stroke-linecap="round" stroke-linejoin="round" fill="none"';
      const single=t.stops.length===1;
      let markup="";
      if(!single){
        if((!planned&&!outer)||highlight)markup+='<path d="'+d+'" '+attrs+' stroke="white" stroke-width="'+round(weight+lw*.39)+'"/>';
        markup+='<path class="route" d="'+d+'" '+attrs+' stroke="'+color+'" stroke-width="'+round(weight)+'"'+gap+'/>';
        if(planned&&!pending&&!quiet)markup+='<path d="'+d+'" '+attrs+' stroke="white" stroke-width="'+round(Math.max(.95,weight*.39))+'"/>';
        markup+='<path class="touch-line" d="'+d+'" stroke="transparent" stroke-width="'+round(Math.max(weight+6,12))+'" fill="none"/>';
        layer.push('<g data-route="'+l.id+'" opacity="'+round(opacity)+'">'+markup+'</g>');
        if(!quiet){
          const pts=t.rounded.map(project);
          const band=weight*1.07+1;
          for(let i=1;i<pts.length;i++){
            let a=pts[i-1],p=pts[i],n=Math.ceil(dist(a,p)/Math.max(2.3,weight*.75));
            for(let j=0;j<n;j++)space.insert(box(mix(a,p,j/n),band),pending||outer&&!fine?0:planned?1:2);
          }
        }
      }
      for(let i=0;i<t.stops.length;i++){
        const s=t.stops[i],n=s.n,p=project(s.p),k=z+":"+n;
        let entry=nodes.get(n);
        if(!entry){
          const priority=starStations[z].indexOf(n);
          entry={n,k,priority:priority<0?0:Math.max(1,65-priority),name:label(n),where:[],ids:new Set(),roots:new Set(),end:false,pinned:false,solid:false,lit:false,quiet:true,focus:k===focus};
          nodes.set(n,entry);
        }
        const p0=t.shape.at(Math.max(0,s.distance-.2));
        const p1=t.shape.at(Math.min(t.length,s.distance+.2));
        const tangent=dir(project(p0),project(p1));
        if(!entry.ids.has(l.id)||!entry.where.some(d=>dist(d.p,p)<1.5))entry.where.push({p,l,tangent,quiet,s});
        entry.ids.add(l.id);entry.roots.add(lineRoot(l));entry.end||=(s.first||s.last)&&t.stops[0].n!==t.stops.at(-1).n;
        entry.pinned||=s.pinned;
        entry.solid||=!planned;entry.lit||=highlight;entry.quiet&&=!!quiet;
      }
    }
  }
  const named=[...nodes.values()];
  for(const e of named){
    e.transfer=e.roots.size>=2;
    e.main=e.where.find(d=>hot(d.l))||e.where.find(d=>d.l.year===0&&!aux(d.l))||e.where.find(d=>d.l.year===0)||e.where[0];
    e.p=e.main.p;
    e.text=e.n==="총신대입구"?(small?"이수":"총신대입구(이수)"):e.n==="대전역@혁신도시"?"대전역(혁신도시)":(small&&(onlyShort[e.name]||nick[e.name]))||e.name;
    e.rank=e.focus?2000:(e.lit?200:0)+e.priority*3+(e.transfer?45:e.end?19:e.pinned?9:0);
  }
  named.sort((a,c)=>c.rank-a.rank);
  const placed=[];
  for(const e of named){
    const p=e.p,main=e.main,quiet=e.quiet&&!e.focus;
    const important=e.focus||e.priority||e.lit||e.end||e.transfer;
    const core=e.priority||e.focus||e.end||e.transfer;
    if(quiet&&(!core||!e.solid))continue;
    const limited=small&&crowded;
    const isOuter=aux(main.l)&&!e.lit&&!e.focus;
    const strong=e.focus||e.lit||e.transfer;
    if(limited&&!e.priority&&!e.focus&&!e.lit&&(!e.end||isOuter))continue;
    const dotR=lw*(e.end?.63:e.pinned?.525:.50)*(isOuter?.86:1);
    const spacing=lw*(strong?1.82:important?1.62:1.40);
    if(!e.focus&&placed.some(other=>dist(other.p,p)<spacing+other.size*.77))continue;
    const group=[...e.roots].filter(l=>!limited||!aux(l)||e.roots.size<=2||e.focus);
    let size=dotR,mark="",wide=dotR,high=dotR;
    if(e.transfer&&group.length>1){
      // Capsules carry a color for each connecting service, with no false stops at crossings.
      const r=clamp(lw*(small?.46:.515),1.13,4.4);
      const border=clamp(lw*.231,.72,1.65);
      const stride=r*2.04,ext=(group.length-1)*stride/2;
      const side=r+border*1.15;
      const locations=e.where;
      let a=p,c=p,span=0;
      for(const l of locations)for(const j of locations){
        const v=dist(l.p,j.p);
        if(v>span){span=v;a=l.p;c=j.p}
      }
      const vertical=Math.abs(Math.sin(main.tangent))>.75;
      const vector=span>lw*.68?[(c[0]-a[0])/span,(c[1]-a[1])/span]:vertical?[0,1]:[1,0];
      const len=Math.max(ext,span/2);
      const center=mix(a,c,.5);
      const at=v=>[center[0]+v*vector[0],center[1]+v*vector[1]];
      const halfX=Math.abs(vector[0])*len+side,halfY=Math.abs(vector[1])*len+side;
      const connector='d="M'+fmt(at(-len))+'L'+fmt(at(len))+'" stroke-linecap="round"';
      mark+='<path '+connector+' stroke="#263449" stroke-width="'+round(2*side+border)+'"/>'+
        '<path '+connector+' stroke="white" stroke-width="'+round(2*side-border)+'"/>';
      const coord=d=>d.p[0]*vector[0]+d.p[1]*vector[1];
      const coordinate=l=>coord(locations.find(d=>lineRoot(d.l)===l)||main);
      group.sort((a,b)=>coordinate(a)-coordinate(b));
      for(const [i,l] of group.entries()){
        const offset=len*(2*i/(group.length-1)-1);
        mark+=circle(at(offset),r*.81,'fill="'+l.color+'"');
      }
      size=side+border/2;wide=halfX+border/2;high=halfY+border/2;
      e.p=center;
    }else{
      const stroke=clamp(lw*(e.end?.32:.25),.76,2.7);
      const rad=Math.max(.72,dotR-stroke*.45);
      // Parallel express proposals share local stops but do not imply a transfer.
      const express=e.where.find(d=>d!==main&&(d.l.id==="b1q"||d.l.id==="b2q")&&dist(p,d.p)>rad*1.65);
      if(express&&!quiet){
        mark+='<path d="M'+fmt(p)+'L'+fmt(express.p)+'" fill="none" stroke="'+main.l.color+'" stroke-width="'+round(stroke)+'"/>';
        mark+=circle(express.p,rad*.84,'fill="#fff" stroke="'+main.l.color+'" stroke-width="'+round(stroke)+'"');
        space.insert(box(express.p,dotR*2+1.2),4);
      }
      mark+=circle(p,rad,'fill="#fff" stroke="'+main.l.color+'" stroke-width="'+round(stroke)+'"');
    }
    if(e.focus)mark=circle(e.p,Math.max(wide,high)+9,'fill="#2763ff" fill-opacity=".16" stroke="#2162F2" stroke-width="2.5"')+mark;
    const symbol=quiet?'<g opacity=".14">'+mark+'</g>':'<g class="station" data-station="'+esc(e.k)+'" opacity="'+(isOuter&&!strong?outerAlpha:1)+'">'+mark+circle(e.p,Math.max(size+2,5.5),'fill="transparent"')+'</g>';
    if(quiet){bg.push(symbol);continue}
    dots.unshift(symbol);
    e.size=size;e.wide=wide;e.high=high;placed.push(e);
    space.insert(box(e.p,wide*2+1.1,high*2+1.1),4);
  }
  // 노선 식별표와 역명은 겹치지 않는 후보 중 가장 가까운 위치를 쓴다.
  const inView=a=>a[0]>=b.x-1&&a[2]<=b.x+b.w+1&&a[1]>=b.y&&a[3]<=b.y+b.h;
  function findSpot(e,w,h,isBadge=false) {
    const {p,main}=e, gap=small?2.5:isBadge?3.4:3.15;
    const dx=w/2+gap+e.wide,dy=h/2+gap+e.high,vertical=Math.abs(Math.sin(main.tangent))>.57;
    const corners=[[dx-1,-dy+1],[-dx+1,-dy+1],[dx-1,dy-1],[-dx+1,dy-1]];
    const onX=[[dx,0],[-dx,0]],onY=[[0,-dy],[0,dy]];
    const order=vertical?[...onX,...onY]:[...onY,...onX];
    if(isBadge&&e.entry){
      const {l,s}=e.entry;
      const t=l.tracks.find(t=>t.stops.includes(s));
      if(t&&t.stops.length>1&&(s.first||s.last)){
        const n=project(t.stops[s.first?1:t.stops.length-2].p);
        order.sort((a,c)=>(a[0]-c[0])*(n[0]-p[0])+(a[1]-c[1])*(n[1]-p[1]));
      }
    }
    let candidates=order.concat(corners);
    if(!small&&!b.rotated&&!isBadge){
      const hint=labelSides[e.k];
      if(hint)candidates.unshift([hint[0]*(dx-1),hint[1]*(dy-1)]);
    }
    if(e.priority||e.lit||e.transfer||isBadge||!small&&!crowded){
      const stepX=[4,8,12],stepY=[4,8,11];
      for(let i=0;i<stepX.length;i++){
        candidates.push(...order.map(([x,y])=>[x+Math.sign(x)*stepX[i],y+Math.sign(y)*stepY[i]]));
        candidates.push([dx,-3-i*3],[-dx,-3-i*3],[dx,3+i*3],[-dx,3+i*3]);
        if(!isBadge)candidates.push([-3-i*4,dy],[3+i*4,dy],[-3-i*4,-dy],[3+i*4,-dy]);
      }
    }
    for(const min of e.focus?[0,1,2,5,8]:e.priority>=62&&!isBadge?[0,1,2,3]:e.priority>39||e.lit||isBadge?[0,1,2]:e.transfer?[0,1]:[0]){
      for(const [a,c] of candidates){
        const center=[p[0]+a,p[1]+c],bounds=box(center,w+1.4,h+1.2);
        if(inView(bounds)&&!space.hit(bounds,min)){
          space.insert(box(center,w+2.9,h+1.85));return center;
        }
      }
    }
  }
  // Where a long name cannot fit beside its station, use the shortest clear leader.
  const connectors=[];
  function offsetLabel(e,w,h){
    const p=e.p;
    const angled=Math.abs(Math.sin(e.main.tangent))>.57;
    const axisX=[[1,0],[-1,0]],axisY=[[0,-1],[0,1]];
    const order=(angled?axisX.concat(axisY):axisY.concat(axisX)).concat([[1,-1],[-1,-1],[1,1],[-1,1]]);
    for(const distance of [9,14,19,24,29,35])for(const [dx,dy] of order){
      const delta=Math.hypot(dx,dy);
      const x=p[0]+dx*(distance/delta+e.wide+w/2+1);
      const y=p[1]+dy*(distance/delta+e.high+h/2+1);
      const center=[x,y];
      const bounds=box(center,w+2,h+1.8);
      if(!inView(bounds)||space.hit(bounds))continue;
      const to=[x-dx*(w/2+1),y-dy*(h/2+1)];
      const from=[p[0]+dx*(e.wide+1.6),p[1]+dy*(e.high+1.6)];
      let free=true;
      for(let i=.12;i<1;i+=.11){
        if(space.hit(box(mix(from,to,i),1.55),1)){free=false;break}
      }
      if(!free)continue;
      connectors.push('<path d="M'+fmt(from)+'L'+fmt(to)+'" fill="none" stroke="#8594A7" stroke-linecap="round" stroke-width=".73"/>');
      space.insert(box(center,w+3,h+2.5));
      for(let i=.12;i<1;i+=.13)space.insert(box(mix(from,to,i),2),3);
      return center;
    }
    // In the full vector sheet keep a hard exclusion zone around labels, symbols
    // and guide lines. Allow a short leader to cross a track in a dense corridor.
    if(options.print||scale>1.9){
      for(let step=10;step<=95;step+=5)for(const [dx,dy] of order){
        const f=step/Math.hypot(dx,dy);
        const from=[p[0]+dx*(e.wide+1.2),p[1]+dy*(e.high+1.2)];
        const to=[from[0]+dx*f,from[1]+dy*f];
        const center=[to[0]+dx*(w*.5+2),to[1]+dy*(h*.5+2)];
        const bounds=box(center,w+3.5,h+2.5);
        if(!inView(bounds)||space.hit(bounds))continue;
        let clear=true;
        for(let i=.04;i<1;i+=1.5/step)if(space.hit(box(mix(from,to,i),1.4),3)){clear=false;break}
        if(!clear)continue;
        connectors.push('<path d="M'+fmt(from)+'L'+fmt(to)+'" stroke="#8191A4" fill="none" stroke-linecap="round" stroke-width=".92"/>');
        space.insert(bounds);
        for(let i=.05;i<1;i+=1.5/step)space.insert(box(mix(from,to,i),1.8),3);
        return center;
      }
    }
  }
  const locationsNamed=[];
  const tryStation=(e,lastPass=false)=>{
    if(!showLabels&&!e.focus||e.named)return;
    const hero=!!e.priority||e.focus;
    const weight=e.focus?820:e.transfer||e.end?760:hero?680:610;
    const sz=fs*(e.focus?1.08:e.transfer||e.end?1:hero?.962:small?.814:.865);
    if(!hero&&!e.lit&&!e.end&&!e.transfer&&!fine&&small&&(crowded||!e.solid))return;
    if(!hero&&!e.lit&&!e.end&&!e.transfer&&scale<.385&&(!small||z==="s"))return;
    if(crowded&&!hero&&!e.lit&&!e.transfer&&!e.end&&small&&!detailed&&!e.pinned)return;
    if(small&&crowded&&!hero&&!e.lit)return;
    if(!fine&&!e.lit&&e.main.l.year===null&&!e.end&&!e.transfer&&!hero)return;
    if(small&&!hero&&!e.end&&!e.transfer&&!e.lit&&locationsNamed.some(p=>dist(e.p,p)<fs*2.24))return;
    const rows=splitName(e,small||options.bilingual);
    const w=Math.max(...rows.map(row=>measure(row,sz,weight)));
    const en=options.bilingual&&(!small||z==="j")&&(hero||e.transfer||scale>.61||e.end)&&romanized(z,e.n);
    const smallSize=sz*.607;
    let pos,withEn=false;
    if(en&&(hero||e.transfer||scale>.95||measure(en,smallSize,480)<w+16)){
      pos=findSpot(e,Math.max(w,measure(en,smallSize,480)),sz*1.84);
      withEn=!!pos;
    }
    if(!pos)pos=findSpot(e,w,sz*1.055*rows.length);
    if(!pos&&lastPass&&!small&&(scale>.56&&!crowded||fine||e.lit||e.priority>52))pos=offsetLabel(e,w,sz*1.055*rows.length);
    if(!pos)return;
    e.named=true;locationsNamed.push(e.p);
    const color=e.focus?"#1B58E4":e.transfer||e.end?"#10161E":hero?"#29333e":"#5b6069";
    const [x,y]=pos;
    const stroke='paint-order="stroke" stroke-linejoin="round" stroke="white" stroke-width="'+round(sz*.265)+'"';
    labels.push('<g class="station-name" data-station="'+esc(e.k)+'">'+rows.map((row,i)=>svgText(x,y+(i-(rows.length-1)/2)*sz*1.05-(withEn?sz*.347:0),row,sz,weight,color,stroke+' letter-spacing="-.20"')).join("")+
      (withEn?svgText(x,y+sz*.527,en,smallSize,480,"#617088",stroke):"")+'</g>');
  };
  for(const e of placed)if(e.focus||e.priority>=58)tryStation(e);
  const count=new Map();
  function tryBadge(l,stop){
    const e=nodes.get(stop);
    if(!e||!e.size||!e.ids.has(l.id)||e.hasBadge||e.quiet)return;
    const entry=e.where.find(d=>d.l===l);
    const token=l.badge||l.name;
    const sz=clamp(fs*(token.length===1?.974:.80),9.2,15);
    const h=sz*1.65,w=token.length===1?h:Math.max(h,measure(token,sz,820)+sz*.93);
    const spot=findSpot({...e,entry},w+2,h+2,true);
    if(!spot)return;
    const [x,y]=spot;
    const id='data-route="'+l.id+'"';
    badges.push('<g '+id+' class="badge">'+rect(x-w/2,y-h/2,w,h,h/2,'fill="'+l.color+'" stroke="#fff" stroke-width="1.6"')+svgText(x,y,token,sz,820,contrasting(l.color))+'</g>');
    e.hasBadge=true;count.set(l,(count.get(l)||0)+1);
  }
  for(let pass=0;pass<2;pass++){
    for(const l of routes.slice().sort((a,c)=>lines.indexOf(a)-lines.indexOf(c))){
      if(muted(l)||!l.badge||small&&!shortLines[z].includes(l.id)&&!hot(l)||small&&crowded&&aux(l)&&!hot(l))continue;
      let ends=badgeDest[l.id]?names(badgeDest[l.id]):[];
      if(!ends.length&&(hot(l)||!small&&!l.parent&&(!crowded||fine||l.year!==null)))ends=[l.paths[0].at(-1),l.paths[0][0]];
      if((count.get(l)||0)>=(small&&!hot(l)?1:pass+1))continue;
      if(pass===1&&small&&!hot(l))continue;
      for(const n of ends){if((count.get(l)||0)>pass)break;tryBadge(l,n)}
    }
    if(pass===0)for(const e of placed)if(e.rank>=40)tryStation(e);
  }
  for(const e of placed)tryStation(e);
  for(const e of placed)if(!e.named)tryStation(e,true);
  return '<g'+zoneAttr+'>'+bg.join("")+fg.join("")+connectors.join("")+dots.join("")+badges.join("")+labels.join("")+heading.join("")+'</g>';
}
function contrasting(hex){
  const rgb=hex.slice(1).match(/../g).map(c=>parseInt(c,16));
  return rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>170?"#172641":"white";
}
function artwork(boards,options){
  return boards.map(b=>drawBoard(b,options)).join("");
}
