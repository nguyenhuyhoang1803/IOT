// Lab 7 - Bài 4: Điều khiển độ sáng LED qua Blynk.
#define BLYNK_TEMPLATE_ID   "DIEN_TEMPLATE_ID"
#define BLYNK_TEMPLATE_NAME "Smart Environment"
#define BLYNK_AUTH_TOKEN    "DIEN_AUTH_TOKEN"
#define BLYNK_PRINT Serial

#include <BlynkSimpleEsp32.h>

const char WIFI_SSID[] = "DIEN_TEN_WIFI";
const char WIFI_PASSWORD[] = "DIEN_MAT_KHAU_WIFI";

constexpr uint8_t LED_PIN = 25;
constexpr int PWM_MAX = 255;
constexpr int PERCENT_MAX = 100;

bool ledEnabled = false;
int selectedBrightness = 50;

void updateLed() {
  const int appliedBrightness = ledEnabled ? selectedBrightness : 0;
  const int duty = (appliedBrightness * PWM_MAX + PERCENT_MAX / 2) / PERCENT_MAX;

  analogWrite(LED_PIN, duty);
  Blynk.virtualWrite(V5, appliedBrightness);

  Serial.printf("Cong tac: %s | Da chon: %d%% | Dau ra: %d%% | PWM: %d\n",
                ledEnabled ? "ON" : "OFF",
                selectedBrightness, appliedBrightness, duty);
}

BLYNK_CONNECTED() {
  // Hiển thị lại trạng thái ESP32 khi kết nối hoặc kết nối lại.
  Blynk.virtualWrite(V3, ledEnabled ? 1 : 0);
  Blynk.virtualWrite(V4, selectedBrightness);
  updateLed();
}

BLYNK_WRITE(V3) {
  ledEnabled = param.asInt() == 1;
  updateLed();
}

BLYNK_WRITE(V4) {
  selectedBrightness = constrain(param.asInt(), 0, PERCENT_MAX);
  updateLed();
}

void setup() {
  Serial.begin(115200);

  // Đèn tắt ngay khi khởi động, kể cả khi Wi-Fi chưa kết nối.
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  analogWrite(LED_PIN, 0);

  Blynk.begin(BLYNK_AUTH_TOKEN, WIFI_SSID, WIFI_PASSWORD);
}

void loop() {
  Blynk.run();
}
