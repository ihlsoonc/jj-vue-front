git remote add origin https://github.com/ihlsoonc/kpcnrm.git
git init;git add .;git commit -m '1224' ;git push origin master

Quasar project설치 :

- node.js와 quasar설치
-	quasar설치 : npm install -g @quasar/cli
-	프로젝트 폴더 생성 : mkdir kpcnrm
-	Quasar project 생성 : 
  .	npm init quasar (default option으로 설치)
  .	package이름 kpcnrm
  .	product name, description등 기술
-	디렉토리 이동 : cd kpcnrm
-	필요한 모듈 설치 : 
  .	npm install axios
  .	npm install xlsx
  .	npm install jspdf, 
  .	npm install jspdf-autotable
  -	npm install ag-grid-community@32.2.0 ag-grid-vue3@32.2.0(version 32.2로 설치 )

-	quasar.confi.js에 Dialog추가
    framework: {
      config: {},
      plugins: ['Dialog'],    //Dialog 추가
    },

Server port 및 web port(개발서버)수정방법
- 서버
  . application.properties의 serverport : 9001 수정
  . application.yml의 아래 수정
      webPort: 9000
      baseUrl: "http://localhost:9001/api"
      webBaseUrl: "http://localhost:9000"

- web: 아래 코드의 baseUrl수정
  . Axiosinterceptor.js,
  . APIs.js

DB start:port 
  . application.properties의 데이터 베이스 설정 부분 수정 - 현재 3306

Application 환경 변수
 - application.yml에 정의되어 있음.(알림톡, 이니시스, SMS , jwt유효기간) 등


참고사항
. 회원 가입시, 전화번호(key)와 이메일은 중복을 허용하지 않는다.
. 인증코드 전송이 필요한 경우 테스트 전화번호를 임의로 넣을 수 있도록 응답메시지에 인증코드가 같이 전송됨. 
. 실제 전송루틴은 주석으로 처리됨(SmsService.java).
  // SingleMessageSentResponse smsresponse = messageService.sendOne(new SingleMessageSendingRequest(message));

프로그램 수행
. bidserver 프로젝트에서 : mvn clean install; mvn spring-boot:run
. bidfront 프로젝트에서 : quasar dev 수행
