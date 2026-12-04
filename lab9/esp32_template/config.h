#pragma once

#if __has_include("wokwi-secrets.h")
#include "wokwi-secrets.h"
#endif

#ifndef TB_DEVICE_TOKEN
#define TB_DEVICE_TOKEN ""
#endif
#ifndef TB_MQTT_HOST
#define TB_MQTT_HOST "host.wokwi.internal"
#endif
#ifndef TB_MQTT_PORT
#define TB_MQTT_PORT 1883
#endif

#define EXERCISE "@EXERCISE@"
#define WIFI_SSID "Wokwi-GUEST"
#define WIFI_PASSWORD ""
#define SENSOR_PIN 34
