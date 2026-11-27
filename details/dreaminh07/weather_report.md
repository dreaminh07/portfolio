
## 프로젝트 개요

Python과 Open-Meteo API를 활용하여 사용자가 선택한 지역의 3일간 날씨 예보를 제공하는 프로그램입니다.

오전 6시와 오후 3시를 기준으로 날씨, 기온, 강수확률, 습도, 풍속을 출력하고 일일 최고 및 최저 기온을 함께 제공합니다.

또한 기능별 Git 브랜치를 생성하고 순차적으로 병합하는 과정을 통해 Git과 GitHub의 버전 관리 방법을 학습했습니다.

## 개발 목적

- Python을 활용한 외부 API 연동
- JSON 데이터 처리 방법 학습
- 사용자 입력에 따른 데이터 조회
- 함수 단위의 기능 분리
- 예외 처리를 통한 프로그램 안정성 향상
- Git 브랜치 생성 및 병합 방법 학습

## 사용 기술

| 기술 | 활용 목적 |
| --- | --- |
| Python | 프로그램 구현 |
| requests | 외부 API에 HTTP 요청 전송 |
| Open-Meteo API | 날씨 예보 데이터 수집 |
| JSON | API 응답 데이터 처리 |
| Git | 브랜치 및 버전 관리 |
| GitHub | 소스 코드 및 변경 이력 관리 |

## 주요 기능

- 서울, 수원, 대전, 부산, 대구의 날씨 조회
- 3일간의 날씨 예보 제공
- 오전 6시 및 오후 3시 날씨 출력
- 기온, 습도, 강수확률, 풍속 출력
- 일일 최고 및 최저 기온 출력
- 날씨 코드의 한글 변환
- 잘못된 지역 입력 시 기본 지역 설정
- API 요청 실패 및 네트워크 오류 처리

## Git 브랜치 관리

프로그램의 기능을 다섯 개의 브랜치로 구분하여 개발했습니다.

| 브랜치 | 담당 기능 |
| --- | --- |
| feature/basic | 기본 날씨 리포트 구조 구성 |
| feature/api | Open-Meteo API 연동 |
| feature/display | 날씨 데이터 출력 형식 구성 |
| feature/location | 사용자 지역 선택 기능 |
| feature/error | API 요청 및 네트워크 오류 처리 |

기능별로 브랜치를 분리하여 개발한 후 순차적으로 main 브랜치에 병합했습니다.

병합 과정에서는 --no-ff 옵션을 활용하여 병합 커밋을 생성하고 기능별 개발 이력이 유지되도록 구성했습니다.

```bash
git merge --no-ff feature/basic
git merge --no-ff feature/api
git merge --no-ff feature/display
git merge --no-ff feature/location
git merge --no-ff feature/error
```

이를 통해 기능 단위의 개발 과정과 변경 사항을 Git 기록에서 확인할 수 있도록 관리했습니다.

## 핵심 코드 및 알고리즘

### 1. 딕셔너리를 활용한 지역 정보 관리

```python
locations = {
    "서울": (37.5665, 126.9780),
    "수원": (37.2636, 127.0286),
    "대전": (36.3504, 127.3845),
    "부산": (35.1796, 129.0756),
    "대구": (35.8714, 128.6014)
}
```

Python의 딕셔너리를 활용하여 지역명과 위도 및 경도 정보를 연결했습니다.

사용자가 입력한 지역명을 키로 사용하여 해당 지역의 좌표를 가져오고, 이를 API 요청에 활용합니다.

### 2. Open-Meteo API 연동

```python
response = requests.get(
    url,
    params=params,
    timeout=10
)

response.raise_for_status()

return response.json()
```

requests 라이브러리를 활용하여 Open-Meteo API에 HTTP GET 요청을 전송합니다.

위도, 경도, 조회 기간, 필요한 기상 정보 등을 요청 파라미터로 전달하고, 응답 데이터를 JSON 형식으로 변환합니다.

요청 제한 시간을 10초로 설정하고 raise_for_status()를 사용하여 HTTP 오류를 확인합니다.

### 3. 특정 시간의 날씨 데이터 추출

```python
def find_hour_data(data, target_time):

    times = data["hourly"]["time"]

    if target_time not in times:
        return None

    index = times.index(target_time)

    return {
        "temperature":
            data["hourly"]["temperature_2m"][index],
        "humidity":
            data["hourly"]["relative_humidity_2m"][index],
        "rain_probability":
            data["hourly"]["precipitation_probability"][index],
        "weather_code":
            data["hourly"]["weather_code"][index],
        "wind_speed":
            data["hourly"]["wind_speed_10m"][index]
    }
```

API에서 제공하는 시간별 날씨 데이터 중 필요한 시간의 정보만 추출하는 함수입니다.

시간 목록에서 원하는 시간의 인덱스를 찾고, 동일한 인덱스를 활용하여 기온, 습도, 강수확률 등의 데이터를 가져옵니다.

이를 통해 전체 시간별 데이터 중 오전 6시와 오후 3시에 해당하는 정보만 선택적으로 출력할 수 있습니다.

### 4. 날씨 코드 변환

```python
return weather_codes.get(code, "알 수 없음")
```

API에서 숫자로 제공하는 날씨 코드를 딕셔너리를 활용하여 한글 날씨 정보로 변환합니다.

등록되지 않은 날씨 코드가 전달되면 "알 수 없음"을 반환하도록 구성했습니다.

### 5. 사용자 입력 처리

```python
if city == "":
    city = "서울"

if city not in locations:
    print("등록되지 않은 지역입니다.")
    print("기본 지역인 서울의 날씨를 표시합니다.")
    city = "서울"
```

사용자가 지역명을 입력하지 않거나 등록되지 않은 지역을 입력했을 경우 기본 지역인 서울의 날씨를 조회하도록 구현했습니다.

잘못된 입력으로 프로그램이 종료되는 상황을 방지하고 기본 기능을 계속 이용할 수 있도록 구성했습니다.

### 6. 예외 처리

```python
try:
    data = get_weather(city)
    print_weather(data, city)

except requests.exceptions.RequestException as error:
    print("날씨 정보를 가져오는 중 오류가 발생했습니다.")
    print(f"오류 내용: {error}")
```

API 요청 과정에서 네트워크 연결 실패, 요청 시간 초과 및 HTTP 오류가 발생할 수 있으므로 try-except 문을 활용했습니다.

오류가 발생했을 때 프로그램이 비정상적으로 종료되는 대신 사용자에게 오류 내용을 안내하도록 구성했습니다.

## 프로그램 실행 흐름

1. 프로그램 실행 및 조회 가능한 지역 출력
2. 사용자에게 지역명 입력받기
3. 입력한 지역의 위도 및 경도 확인
4. Open-Meteo API에 날씨 데이터 요청
5. JSON 응답 데이터 처리
6. 오전 6시 및 오후 3시 날씨 데이터 추출
7. 날씨 코드의 한글 변환
8. 날짜별 날씨 리포트 출력
9. 요청 오류 발생 시 안내 메시지 출력

## 프로그램 실행 방법

### 1. 저장소 복제

```bash
git clone https://github.com/dreaminh07/weather_report.git
cd weather_report
```

### 2. 라이브러리 설치

```bash
pip install requests
```

### 3. 프로그램 실행

```bash
python weather-report.py
```

### 4. 지역 선택

프로그램을 실행한 후 서울, 수원, 대전, 부산, 대구 중 원하는 지역을 입력합니다.

별도의 지역명을 입력하지 않으면 서울의 날씨를 조회합니다.

실제 날씨 예보 데이터를 가져오기 위해 인터넷 연결이 필요합니다.

## 문제 해결 과정

### 외부 API 데이터 처리

API에서 반환하는 데이터에는 시간별 기상 정보와 일별 기온 정보가 구분되어 있습니다.

필요한 시간의 데이터를 추출하기 위해 시간 목록에서 인덱스를 찾고, 동일한 인덱스를 활용하여 각 기상 정보를 가져오는 방식으로 구성했습니다.

### 사용자 입력 및 API 오류 처리

사용자가 등록되지 않은 지역을 입력하거나 외부 API 요청이 실패하는 상황을 고려했습니다.

기본 지역 설정과 예외 처리를 적용하여 예상하지 못한 상황에서도 사용자에게 적절한 안내를 제공하도록 구성했습니다.

### 기능별 브랜치 관리

프로그램의 모든 기능을 하나의 브랜치에서 개발하는 대신 기본 구조, API 연동, 출력, 지역 선택, 오류 처리 기능을 분리했습니다.

각 기능을 순차적으로 병합하면서 Git 브랜치의 역할과 병합 과정을 학습했습니다.

## 느낀 점

이번 프로젝트를 통해 Git과 GitHub가 단순히 코드를 저장하는 도구가 아니라 개발 과정과 코드의 변경 이력을 체계적으로 관리하는 도구라는 점을 이해할 수 있었습니다.

특히 기능별로 브랜치를 생성하고 병합하는 과정을 직접 경험하면서 브랜치를 활용하는 이유와 기능을 독립적으로 개발하는 방식의 중요성을 배웠습니다.

또한 외부 API를 활용하여 실제 데이터를 가져오고 필요한 정보를 추출하는 과정에서 Python을 활용한 데이터 처리 방법을 학습할 수 있었습니다.

사용자의 잘못된 입력이나 네트워크 오류를 고려하면서 정상적인 기능 구현뿐만 아니라 예외 상황에 대한 처리도 중요하다는 점을 느꼈습니다.

이번 프로젝트는 이후 GitHub를 활용한 팀 프로젝트와 외부 API 기반 웹 서비스 개발을 위한 기초적인 경험이 되었습니다.

## 향후 개선 방향

- 조회 가능한 지역 확대
- 사용자 지정 조회 기간 설정
- 시간대별 날씨 조회 기능 추가
- 날씨 데이터의 그래프 시각화
- 웹 기반 날씨 대시보드 제작
- 날씨 데이터 자동 조회 및 저장
- pytest를 활용한 자동화 테스트 추가
- GitHub Actions를 활용한 정기 날씨 리포트 생성
- API 응답의 단위 정보에 따른 정확한 출력
