#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include "config.h"

WiFiClient transport;
PubSubClient mqtt(transport);
uint32_t lastConnect = 0;
uint32_t lastSample = 0;
bool firstConnect = true;

void setup() {
  Serial.begin(115200);
  analogSetPinAttenuation(SENSOR_PIN, ADC_11db);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  mqtt.setServer(TB_MQTT_HOST, TB_MQTT_PORT);
  mqtt.setSocketTimeout(2);
  if (!TB_DEVICE_TOKEN[0]) Serial.println("Add the device access token to wokwi-secrets.h");
}

void loop() {
  if (!TB_DEVICE_TOKEN[0] || WiFi.status() != WL_CONNECTED) {
    delay(20);
    return;
  }
  uint32_t now = millis();
  if (!mqtt.connected() && (firstConnect || now - lastConnect >= 5000)) {
    firstConnect = false;
    lastConnect = now;
    String clientId = String("lab9-") + EXERCISE + "-" + String((uint32_t) ESP.getEfuseMac(), HEX);
    bool connected = mqtt.connect(clientId.c_str(), TB_DEVICE_TOKEN, nullptr);
    Serial.printf("MQTT %s rc=%d\n", connected ? "connected" : "failed", mqtt.state());
  }
  mqtt.loop();
  now = millis();
  if (mqtt.connected() && now - lastSample >= 2000) {
    lastSample = now;
    // A potentiometer makes it easy to hold or change the simulated temperature.
    float temperature = 20.0f + analogRead(SENSOR_PIN) * 25.0f / 4095.0f;
    char payload[48];
    snprintf(payload, sizeof(payload), "{\"temperature\":%.1f}", temperature);
    if (mqtt.publish("v1/devices/me/telemetry", payload)) Serial.println(payload);
  }
  delay(10);
}
