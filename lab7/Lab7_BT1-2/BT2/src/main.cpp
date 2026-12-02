#define BLYNK_PRINT Serial
#include <Arduino.h>
#include <WiFi.h>
#include "secrets.h"
#include <BlynkSimpleEsp32.h>
#include <DHTesp.h>

namespace {
constexpr uint8_t DHT_PIN = 15;
constexpr uint32_t SEND_INTERVAL_MS = 3000;

DHTesp dht;
BlynkTimer timer;

void sendSensorData() {
  const TempAndHumidity data = dht.getTempAndHumidity();
  if (isnan(data.temperature) || isnan(data.humidity)) {
    Serial.println("Loi: khong doc duoc DHT22, bo qua lan gui nay.");
    return;
  }

  const int temperature = lround(data.temperature);
  const int humidity = lround(data.humidity);

  Blynk.virtualWrite(V0, temperature);
  Blynk.virtualWrite(V1, humidity);
  Blynk.virtualWrite(V2, 0);  // Bài 1–2 chưa điều khiển LED vật lý.

  Serial.printf("Temperature: %d C | Humidity: %d %% | LED: 0\n",
                temperature, humidity);
}
}

void setup() {
  Serial.begin(115200);
  delay(100);
  Serial.println("\nKhoi dong Lab7_Blynk...");

  dht.setup(DHT_PIN, DHTesp::DHT22);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Dang ket noi WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
    Serial.print('.');
  }
  Serial.printf("\nWiFi connected: %s\n", WiFi.localIP().toString().c_str());

  Blynk.config(BLYNK_AUTH_TOKEN);
  if (Blynk.connect(10000)) {
    Serial.println("Blynk connected");
  } else {
    Serial.println("Blynk chua ket noi; se tu thu lai trong loop().");
  }

  timer.setInterval(SEND_INTERVAL_MS, sendSensorData);
}

void loop() {
  Blynk.run();
  timer.run();

  if (!Blynk.connected()) {
    static uint32_t lastReconnectAttempt = 0;
    const uint32_t now = millis();
    if (now - lastReconnectAttempt >= 10000) {
      lastReconnectAttempt = now;
      Serial.println("Blynk mat ket noi, dang thu ket noi lai...");
      Blynk.connect(1000);
    }
  }
}

